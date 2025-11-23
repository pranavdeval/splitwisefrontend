import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { groupAPI } from '../services/api';
import Layout from '../components/Layout';
import ExpenseForm from '../components/ExpenseForm';
import {
  ArrowLeft,
  Plus,
  DollarSign,
  Users as UsersIcon,
  Receipt,
  TrendingUp,
  Loader,
  AlertCircle,
  Copy,
  Check,
} from 'lucide-react';

const GroupDetail = () => {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchGroup();
  }, [groupId]);

  const fetchGroup = async () => {
    try {
      setLoading(true);
      const response = await groupAPI.getGroup(groupId);
      setGroup(response.data);
      setError('');
    } catch (err) {
      console.error('Error fetching group:', err);
      setError('Failed to load group details');
    } finally {
      setLoading(false);
    }
  };

  const handleAddExpense = async (expenseData) => {
    try {
      await groupAPI.addExpense(groupId, expenseData);
      setShowExpenseForm(false);
      fetchGroup(); // Refresh group data
    } catch (err) {
      console.error('Error adding expense:', err);
      alert(err.response?.data?.message || 'Failed to add expense');
    }
  };

  const copyGroupId = () => {
    navigator.clipboard.writeText(groupId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getExpenseTypeLabel = (type) => {
    return type?.charAt(0) + type?.slice(1).toLowerCase();
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <Loader className="h-8 w-8 text-purple-600 animate-spin" />
        </div>
      </Layout>
    );
  }

  if (error || !group) {
    return (
      <Layout>
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center space-x-2">
          <AlertCircle className="h-5 w-5" />
          <span>{error || 'Group not found'}</span>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="animate-fade-in">
        {/* Header */}
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center space-x-2 text-white hover:text-purple-100 mb-6 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Back to Dashboard</span>
        </button>

        {/* Group Info Card */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">{group.groupName}</h1>
              <div className="flex items-center space-x-2 text-gray-600">
                <span className="text-sm">Group ID: {group.groupId}</span>
                <button
                  onClick={copyGroupId}
                  className="p-1 hover:bg-gray-100 rounded transition-colors"
                  title="Copy Group ID"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-green-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
            <button
              onClick={() => setShowExpenseForm(true)}
              className="flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors font-semibold shadow-md"
            >
              <Plus className="h-5 w-5" />
              <span>Add Expense</span>
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-6">
            <div className="bg-purple-50 rounded-lg p-4">
              <div className="flex items-center space-x-2 text-purple-600 mb-1">
                <UsersIcon className="h-5 w-5" />
                <span className="text-sm font-medium">Members</span>
              </div>
              <p className="text-2xl font-bold text-purple-700">{group.users?.length || 0}</p>
            </div>
            <div className="bg-indigo-50 rounded-lg p-4">
              <div className="flex items-center space-x-2 text-indigo-600 mb-1">
                <Receipt className="h-5 w-5" />
                <span className="text-sm font-medium">Expenses</span>
              </div>
              <p className="text-2xl font-bold text-indigo-700">{group.expenses?.length || 0}</p>
            </div>
            <div className="bg-pink-50 rounded-lg p-4">
              <div className="flex items-center space-x-2 text-pink-600 mb-1">
                <TrendingUp className="h-5 w-5" />
                <span className="text-sm font-medium">Total</span>
              </div>
              <p className="text-2xl font-bold text-pink-700">
                $
                {group.expenses
                  ?.reduce((sum, exp) => sum + exp.amount, 0)
                  .toFixed(2) || '0.00'}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Balance Sheet */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center space-x-2">
              <DollarSign className="h-6 w-6 text-purple-600" />
              <span>Balance Sheet</span>
            </h2>
            
            {group.balanceSheet?.entries && group.balanceSheet.entries.length > 0 ? (
              <div className="space-y-3">
                {group.balanceSheet.entries.map((entry, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-purple-200 flex items-center justify-center">
                        <span className="text-sm font-semibold text-purple-700">
                          {entry.user1.firstName.charAt(0)}
                          {entry.user1.lastName.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800">
                          {entry.user1.firstName} {entry.user1.lastName}
                        </p>
                        <p className="text-xs text-gray-500">owes</p>
                      </div>
                    </div>
                    
                    <div className="text-center px-4">
                      <p className="text-lg font-bold text-purple-600">
                        ${entry.amount.toFixed(2)}
                      </p>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-800">
                          {entry.user2.firstName} {entry.user2.lastName}
                        </p>
                        <p className="text-xs text-gray-500">receives</p>
                      </div>
                      <div className="w-10 h-10 rounded-full bg-indigo-200 flex items-center justify-center">
                        <span className="text-sm font-semibold text-indigo-700">
                          {entry.user2.firstName.charAt(0)}
                          {entry.user2.lastName.charAt(0)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <DollarSign className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                <p>No balances yet</p>
                <p className="text-sm">Add expenses to see who owes whom</p>
              </div>
            )}
          </div>

          {/* Members */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center space-x-2">
              <UsersIcon className="h-6 w-6 text-purple-600" />
              <span>Members</span>
            </h2>
            <div className="space-y-3">
              {group.users?.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg"
                >
                  <div className="w-12 h-12 rounded-full bg-purple-200 flex items-center justify-center">
                    <span className="text-lg font-semibold text-purple-700">
                      {user.firstName.charAt(0)}
                      {user.lastName.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">
                      {user.firstName} {user.lastName}
                    </p>
                    <p className="text-sm text-gray-500">{user.emailId}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Expenses List */}
        <div className="bg-white rounded-xl shadow-lg p-6 mt-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center space-x-2">
            <Receipt className="h-6 w-6 text-purple-600" />
            <span>Recent Expenses</span>
          </h2>
          
          {group.expenses && group.expenses.length > 0 ? (
            <div className="space-y-3">
              {group.expenses.slice().reverse().map((expense) => (
                <div
                  key={expense.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center">
                      <Receipt className="h-6 w-6 text-indigo-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">
                        Paid by {expense.paidUser.firstName} {expense.paidUser.lastName}
                      </p>
                      <p className="text-sm text-gray-500">
                        Split: {getExpenseTypeLabel(expense.type)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-800">${expense.amount.toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <Receipt className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-medium mb-2">No expenses yet</p>
              <p className="text-sm mb-4">Start adding expenses to track who owes what</p>
              <button
                onClick={() => setShowExpenseForm(true)}
                className="inline-flex items-center space-x-2 bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors font-semibold"
              >
                <Plus className="h-5 w-5" />
                <span>Add First Expense</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Add Expense Modal */}
      {showExpenseForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 animate-fade-in">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Add New Expense</h3>
            <ExpenseForm
              group={group}
              onSubmit={handleAddExpense}
              onCancel={() => setShowExpenseForm(false)}
            />
          </div>
        </div>
      )}
    </Layout>
  );
};

export default GroupDetail;
