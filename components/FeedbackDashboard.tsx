import React, { useEffect, useState } from 'react';
import { dataService } from '../services/dataService';

const FeedbackDashboard: React.FC = () => {
  const [feedback, setFeedback] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const f = await dataService.getFeedback();
        setFeedback(f || []);
      } catch (err) {
        console.error('Failed to load feedback', err);
        setFeedback([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // Aggregations
  const byCourse = feedback.reduce((acc: any, fb: any) => {
    const key = fb.courseName || 'Unknown';
    acc[key] = acc[key] || { count: 0, hours: 0, items: [] };
    acc[key].count += 1;
    acc[key].hours += Number(fb.hoursSpent || 0);
    acc[key].items.push(fb);
    return acc;
  }, {} as Record<string, any>);

  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-semibold text-gray-900 dark:text-white">Student Feedback Dashboard</h3>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl border p-4">
            <h4 className="font-semibold mb-3">Summary by Course</h4>
            {Object.keys(byCourse).length === 0 && <p>No feedback yet.</p>}
            {Object.entries(byCourse).map(([course, val]) => (
              <div key={course} className="py-2 border-b last:border-b-0">
                <div className="flex justify-between">
                  <strong>{course}</strong>
                  <span className="text-sm text-gray-500">{val.count} responses • {val.hours} hrs</span>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl border p-4">
            <h4 className="font-semibold mb-3">Recent Feedback</h4>
            {feedback.length === 0 && <p>No feedback yet.</p>}
            <div className="space-y-3 max-h-[420px] overflow-auto">
              {feedback.slice().reverse().map((f, idx) => (
                <div key={f.id || idx} className="p-3 rounded-lg border">
                  <div className="flex justify-between">
                    <div>
                      <div className="text-sm font-medium">{f.courseName || 'Unknown course'}</div>
                      <div className="text-xs text-gray-500">{f.studentName || 'Anonymous'} • {f.center || ''}</div>
                    </div>
                    <div className="text-sm text-gray-500">{f.submittedAt ? new Date(f.submittedAt).toLocaleString() : ''}</div>
                  </div>
                  <div className="mt-2 text-sm text-gray-700">
                    <p><strong>Highlights:</strong> {f.highlights}</p>
                    <p className="mt-1"><strong>Challenges:</strong> {f.challenges}</p>
                    <p className="mt-1"><strong>Improvements:</strong> {f.improvements}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FeedbackDashboard;
