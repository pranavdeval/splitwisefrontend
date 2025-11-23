import { useState } from 'react';
import { DollarSign, Users as UsersIcon, Percent, Hash } from 'lucide-react';

const ExpenseForm = ({ group, onSubmit, onCancel }) => {
  const [expenseType, setExpenseType] = useState('EQUAL');
  const [formData, setFormData] = useState({
    paidUser: '',
    amount: '',
    users: [],
    userShares: {},
    userPercentages: {},
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    let payload = {
      type: expenseType,
      paidUser: parseInt(formData.paidUser),
      amount: parseFloat(formData.amount),
    };

    if (expenseType === 'EQUAL') {
      payload.users = formData.users.map(id => parseInt(id));
    } else if (expenseType === 'SHARE') {
      payload.userShares = Object.fromEntries(
        Object.entries(formData.userShares).map(([k, v]) => [parseInt(k), parseInt(v)])
      );
    } else if (expenseType === 'PERCENTAGE') {
      payload.userPercentages = Object.fromEntries(
        Object.entries(formData.userPercentages).map(([k, v]) => [parseInt(k), parseFloat(v)])
      );
    }

    onSubmit(payload);
  };

  const handleUserToggle = (userId) => {
    const users = formData.users.includes(userId)
      ? formData.users.filter(id => id !== userId)
      : [...formData.users, userId];
    setFormData({ ...formData, users });
  };

  const handleShareChange = (userId, value) => {
    setFormData({
      ...formData,
      userShares: {
        ...formData.userShares,
        [userId]: value,
      },
    });
  };

  const handlePercentageChange = (userId, value) => {
    setFormData({
      ...formData,
      userPercentages: {
        ...formData.userPercentages,
        [userId]: value,
      },
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Expense Type Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Split Type
        </label>
        <div className="grid grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setExpenseType('EQUAL')}
            className={`p-4 border-2 rounded-lg transition-all ${
              expenseType === 'EQUAL'
                ? 'border-purple-500 bg-purple-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <UsersIcon className={`h-6 w-6 mx-auto mb-2 ${
              expenseType === 'EQUAL' ? 'text-purple-600' : 'text-gray-400'
            }`} />
            <span className="text-sm font-medium">Equal</span>
          </button>

          <button
            type="button"
            onClick={() => setExpenseType('SHARE')}
            className={`p-4 border-2 rounded-lg transition-all ${
              expenseType === 'SHARE'
                ? 'border-purple-500 bg-purple-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <Hash className={`h-6 w-6 mx-auto mb-2 ${
              expenseType === 'SHARE' ? 'text-purple-600' : 'text-gray-400'
            }`} />
            <span className="text-sm font-medium">Share</span>
          </button>

          <button
            type="button"
            onClick={() => setExpenseType('PERCENTAGE')}
            className={`p-4 border-2 rounded-lg transition-all ${
              expenseType === 'PERCENTAGE'
                ? 'border-purple-500 bg-purple-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <Percent className={`h-6 w-6 mx-auto mb-2 ${
              expenseType === 'PERCENTAGE' ? 'text-purple-600' : 'text-gray-400'
            }`} />
            <span className="text-sm font-medium">Percentage</span>
          </button>
        </div>
      </div>

      {/* Amount */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Total Amount
        </label>
        <div className="relative">
          <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="number"
            step="0.01"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
            placeholder="0.00"
            required
          />
        </div>
      </div>

      {/* Paid By */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Paid By
        </label>
        <select
          value={formData.paidUser}
          onChange={(e) => setFormData({ ...formData, paidUser: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
          required
        >
          <option value="">Select member</option>
          {group.users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.firstName} {user.lastName}
            </option>
          ))}
        </select>
      </div>

      {/* Split Details */}
      {expenseType === 'EQUAL' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Split Between
          </label>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {group.users.map((user) => (
              <label
                key={user.id}
                className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={formData.users.includes(user.id)}
                  onChange={() => handleUserToggle(user.id)}
                  className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                />
                <span className="ml-3 text-sm font-medium text-gray-700">
                  {user.firstName} {user.lastName}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      {expenseType === 'SHARE' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Shares
          </label>
          <div className="space-y-3 max-h-48 overflow-y-auto">
            {group.users.map((user) => (
              <div key={user.id} className="flex items-center space-x-3">
                <span className="flex-1 text-sm font-medium text-gray-700">
                  {user.firstName} {user.lastName}
                </span>
                <input
                  type="number"
                  min="0"
                  value={formData.userShares[user.id] || ''}
                  onChange={(e) => handleShareChange(user.id, e.target.value)}
                  className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  placeholder="0"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {expenseType === 'PERCENTAGE' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Percentages (must total 100%)
          </label>
          <div className="space-y-3 max-h-48 overflow-y-auto">
            {group.users.map((user) => (
              <div key={user.id} className="flex items-center space-x-3">
                <span className="flex-1 text-sm font-medium text-gray-700">
                  {user.firstName} {user.lastName}
                </span>
                <div className="relative w-24">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    value={formData.userPercentages[user.id] || ''}
                    onChange={(e) => handlePercentageChange(user.id, e.target.value)}
                    className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                    placeholder="0"
                  />
                  <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                    %
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Buttons */}
      <div className="flex space-x-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold"
        >
          Add Expense
        </button>
      </div>
    </form>
  );
};

export default ExpenseForm;
