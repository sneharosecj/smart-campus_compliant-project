import React, { useEffect, useState } from 'react';
import api from '../api/axios';

// Fulfills the "Admin Dashboard > Manage users" requirement: an Admin can see
// the students who have filed complaints in their category. Full account
// editing/deletion of users stays with the Super Admin (see Manage Users page),
// keeping role boundaries clean while still giving Admins visibility here.
const AdminStudents = () => {
  const [students, setStudents] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const { data } = await api.get('/users/my-students');
        setStudents(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load students');
      }
    };
    fetchStudents();
  }, []);

  return (
    <div>
      <h2>Students in My Category</h2>
      {error && <p className="error-text">{error}</p>}

      {students.length === 0 ? (
        <p>No students have filed complaints in your category yet.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Joined On</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s._id}>
                <td>{s.name}</td>
                <td>{s.email}</td>
                <td>{new Date(s.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AdminStudents;
