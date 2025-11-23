import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { groupAPI } from '../services/api';
import Layout from '../components/Layout';
import { Plus, Users, DollarSign, AlertCircle, Loader } from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [joinGroupId, setJoinGroupId] = useState('');

  useEffect(() => {
    fetchGroups();
  }, []);

  const fetchGroups = async () => {
    try {
      setLoading(true);
      const response = await groupAPI.getGroups();
      setGroups(response.data);
      setError('');
    } catch (err) {
      console.error('Error fetching groups:', err);
      setError('Failed to load groups');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinGroup = async (e) => {
    e.preventDefault();
    try {
      await groupAPI.joinGroup(parseInt(joinGroupId));
      setShowJoinModal(false);
      setJoinGroupId('');
      fetchGroups(); // Refresh groups list
    } catch (err) {
      console.error('Error joining group:', err);
      alert(err.response?.data?.message || 'Failed to join group');
    }
  };

  const calculateTotalBalance = (balanceSheet) => {
    if (!balanceSheet?.entries) return 0;
    return balanceSheet.entries.reduce((sum, entry) => sum + entry.amount, 0);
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

  return (
    <Layout>
      <div className="animate-fade-in">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">My Groups</h1>
            <p className="text-purple-100">Manage your shared expenses</p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={() => setShowJoinModal(true)}
              className="flex items-center space-x-2 bg-white text-purple-600 px-4 py-2 rounded-lg hover:bg-purple-50 transition-colors font-semibold shadow-md"
            >
              <Users className="h-5 w-5" />
              <span>Join Group</span>
            </button>
            <button
              onClick={() => navigate('/create-group')}
              className="flex items-center space-x-2 bg-white text-purple-600 px-4 py-2 rounded-lg hover:bg-purple-50 transition-colors font-semibold shadow-md"
            >
              <Plus className="h-5 w-5" />
              <span>Create Group</span>
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-6 flex items-center space-x-2">
            <AlertCircle className="h-5 w-5" />
            <span>{error}</span>
          </div>
        )}

        {/* Groups Grid */}
        {groups.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No groups yet</h3>
            <p className="text-gray-500 mb-6">Create a group or join an existing one to get started</p>
            <button
              onClick={() => navigate('/create-group')}
              className="inline-flex items-center space-x-2 bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors font-semibold"
            >
              <Plus className="h-5 w-5" />
              <span>Create Your First Group</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {groups.map((group) => (
              <div
                key={group.groupId}
                onClick={() => navigate(`/group/${group.groupId}`)}
                className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 cursor-pointer overflow-hidden group"
              >
                <div className="bg-gradient-to-r from-purple-500 to-indigo-500 p-4">
                  <h3 className="text-xl font-bold text-white truncate">{group.groupName}</h3>
                  <p className="text-purple-100 text-sm">ID: {group.groupId}</p>
                </div>
                
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2 text-gray-600">
                      <Users className="h-5 w-5" />
                      <span className="text-sm font-medium">{group.users?.length || 0} members</span>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-600">
                      <DollarSign className="h-5 w-5" />
                      <span className="text-sm font-medium">{group.expenses?.length || 0} expenses</span>
                    </div>
                  </div>

                  {/* Balance Preview */}
                  {group.balanceSheet?.entries && group.balanceSheet.entries.length > 0 && (
                    <div className="bg-purple-50 rounded-lg p-3 mt-4">
                      <p className="text-xs text-gray-600 mb-1">Total Outstanding</p>
                      <p className="text-lg font-bold text-purple-600">
                        ${calculateTotalBalance(group.balanceSheet).toFixed(2)}
                      </p>
                    </div>
                  )}

                  {/* Members Preview */}
                  <div className="mt-4">
                    <div className="flex -space-x-2">
                      {group.users?.slice(0, 4).map((user) => (
                        <div
                          key={user.id}
                          className="w-8 h-8 rounded-full bg-purple-200 border-2 border-white flex items-center justify-center"
                          title={`${user.firstName} ${user.lastName}`}
                        >
                          <span className="text-xs font-semibold text-purple-700">
                            {user.firstName.charAt(0)}
                            {user.lastName.charAt(0)}
                          </span>
                        </div>
                      ))}
                      {group.users && group.users.length > 4 && (
                        <div className="w-8 h-8 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center">
                          <span className="text-xs font-semibold text-gray-600">
                            +{group.users.length - 4}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="px-6 pb-4">
                  <div className="text-purple-600 text-sm font-semibold group-hover:text-purple-700 flex items-center">
                    <span>View Details</span>
                    <span className="ml-1 group-hover:translate-x-1 transition-transform">→</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Join Group Modal */}
      {showJoinModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 animate-fade-in">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Join a Group</h3>
            <form onSubmit={handleJoinGroup} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Group ID
                </label>
                <input
                  type="number"
                  value={joinGroupId}
                  onChange={(e) => setJoinGroupId(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  placeholder="Enter group ID"
                  required
                />
              </div>
              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setShowJoinModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold"
                >
                  Join
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Dashboard;
