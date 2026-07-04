import React, { useState } from 'react';
import { Course, WeeklyLog } from '../types';

interface WeeklyReportFormProps {
  courses: Course[];
  weeklyLogs: WeeklyLog[];
  onSave: (log: WeeklyLog) => Promise<void>;
}

const WeeklyReportForm: React.FC<WeeklyReportFormProps> = ({ courses, weeklyLogs, onSave }) => {
  const [courseId, setCourseId] = useState<number>(courses[0]?.id || 0);
  const [weekNumber, setWeekNumber] = useState<number>(1);
  const [hoursLogged, setHoursLogged] = useState<number>(0);
  const [modulesCovered, setModulesCovered] = useState<number>(0);
  const [challenges, setChallenges] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatusMessage(null);
    setErrorMessage(null);

    if (!courseId || weekNumber <= 0 || hoursLogged < 0 || modulesCovered < 0) {
      setErrorMessage('Please provide a valid course, week number, hours, and modules covered.');
      return;
    }

    const duplicate = weeklyLogs.some(log => log.courseId === courseId && log.weekNumber === weekNumber);
    if (duplicate) {
      setErrorMessage('A weekly report already exists for this course and week.');
      return;
    }

    const newLog: WeeklyLog = {
      id: Date.now().toString(),
      courseId,
      weekNumber,
      hoursLogged,
      modulesCoveredThisWeek: modulesCovered > 0 ? Array.from({ length: modulesCovered }, (_, i) => i + 1) : [],
      challenges,
      submittedAt: new Date().toISOString()
    };

    try {
      await onSave(newLog);
      setStatusMessage('Weekly report saved successfully.');
      setErrorMessage(null);
      setWeekNumber(1);
      setHoursLogged(0);
      setModulesCovered(0);
      setChallenges('');
    } catch (error) {
      setErrorMessage('Unable to save the weekly report yet. Please try again.');
    }
  };

  if (courses.length === 0) {
    return (
      <div className="space-y-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        <h4 className="text-xl font-semibold text-gray-900 dark:text-white">Weekly Reports</h4>
        <p className="text-sm text-gray-500 dark:text-gray-400">You currently have no assigned courses. Create or assign a course to submit weekly reports.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h4 className="text-xl font-semibold text-gray-900 dark:text-white">Submit Weekly Course Report</h4>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Capture weekly progress, hours, and any challenges your students faced.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {errorMessage && (
          <div className="rounded-lg bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 p-3 text-sm text-red-700 dark:text-red-200">
            {errorMessage}
          </div>
        )}
        {statusMessage && (
          <div className="rounded-lg bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-700 p-3 text-sm text-green-700 dark:text-green-200">
            {statusMessage}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-200">Course</span>
            <select
              value={courseId}
              onChange={e => setCourseId(parseInt(e.target.value, 10))}
              className="mt-2 w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-gray-900 dark:text-gray-100"
            >
              {courses.map(course => (
                <option key={course.id} value={course.id}>{course.title}</option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-200">Week Number</span>
            <input
              type="number"
              min={1}
              value={weekNumber}
              onChange={e => setWeekNumber(parseInt(e.target.value, 10))}
              className="mt-2 w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-gray-900 dark:text-gray-100"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-200">Hours Logged</span>
            <input
              type="number"
              min={0}
              value={hoursLogged}
              onChange={e => setHoursLogged(parseInt(e.target.value, 10))}
              className="mt-2 w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-gray-900 dark:text-gray-100"
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-200">Modules Covered</span>
            <input
              type="number"
              min={0}
              value={modulesCovered}
              onChange={e => setModulesCovered(parseInt(e.target.value, 10))}
              className="mt-2 w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-gray-900 dark:text-gray-100"
            />
          </label>
        </div>

        <label className="block">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-200">Key Challenges This Week</span>
          <textarea
            value={challenges}
            onChange={e => setChallenges(e.target.value)}
            className="mt-2 w-full min-h-[100px] rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-gray-900 dark:text-gray-100"
            placeholder="Describe any student struggles, content gaps, or technical issues..."
          />
        </label>

        <button
          type="submit"
          className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 transition"
        >
          Save Weekly Report
        </button>
      </form>
    </div>
  );
};

export default WeeklyReportForm;
