import React, { useContext } from 'react';
import { AuthContext } from '../App';

const MyPerformance = () => {
    const { auth } = useContext(AuthContext);

    return (
        <div>
            <h3 className="text-3xl font-medium text-gray-700">My Performance</h3>
            <p className="mt-4">Welcome back, <strong>{auth?.user?.name}</strong>!</p>
            <p>This is where your personal performance data will be displayed.</p>
        </div>
    );
};

export default MyPerformance;