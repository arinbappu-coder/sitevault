import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, RefreshCw, Trash2, X } from 'lucide-react';
import { apiUrl } from '../api.js';

async function adminRequest(path, options = {}) {
  const token = await window.siteVaultAuth.getIdToken();
  const headers = { Authorization: `Bearer ${token}`, ...options.headers };
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  const response = await fetch(apiUrl(path), { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Course request failed.');
  return data;
}

export default function CoursesAdminPanel() {
  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState('');
  const [courseName, setCourseName] = useState('');
  const [partNumber, setPartNumber] = useState('1');
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoFile, setVideoFile] = useState(null);
  const [editingLessonId, setEditingLessonId] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const fileInput = useRef(null);
  const selectedCourse = courses.find((course) => course.id === courseId) || courses[0];
  const lessons = selectedCourse?.lessons || [];

  const loadCourses = useCallback(async () => {
    const data = await adminRequest('/api/admin/courses');
    const items = data.courses || [];
    setCourses(items);
    setCourseId((current) => items.some((course) => course.id === current) ? current : items[0]?.id || '');
  }, []);

  useEffect(() => {
    let active = true;
    loadCourses()
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [loadCourses]);

  const applyUpdatedCourse = (updatedCourse) => {
    setCourses((current) => {
      const exists = current.some((course) => course.id === updatedCourse.id);
      return exists
        ? current.map((course) => course.id === updatedCourse.id ? updatedCourse : course)
        : [...current, updatedCourse];
    });
    setCourseId(updatedCourse.id);
  };

  const createTrack = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const data = await adminRequest('/api/admin/courses', {
        method: 'POST',
        body: JSON.stringify({ title: courseName }),
      });
      applyUpdatedCourse(data.course);
      setCourseName('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const resetLessonForm = () => {
    setEditingLessonId('');
    setPartNumber('1');
    setTitle('');
    setNotes('');
    setVideoUrl('');
    setVideoFile(null);
    if (fileInput.current) fileInput.current.value = '';
  };

  const editLesson = (lesson) => {
    setEditingLessonId(lesson.id);
    setPartNumber(String(lesson.partNumber));
    setTitle(lesson.title);
    setNotes(lesson.notes || '');
    setVideoUrl(lesson.videoUrl.startsWith('/api/courses/videos/') ? '' : lesson.videoUrl);
    setVideoFile(null);
    if (fileInput.current) fileInput.current.value = '';
    setError('');
  };

  const saveLesson = async (event) => {
    event.preventDefault();
    if (!selectedCourse) {
      setError('Create or select a course track first.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('courseId', selectedCourse.id);
      formData.append('partNumber', partNumber);
      formData.append('title', title);
      formData.append('notes', notes);
      formData.append('videoUrl', videoUrl.trim());
      if (videoFile) formData.append('video', videoFile);
      const path = editingLessonId
        ? `/api/admin/courses/lessons/${editingLessonId}`
        : '/api/admin/courses/lessons';
      const data = await adminRequest(path, {
        method: editingLessonId ? 'PATCH' : 'POST',
        body: formData,
      });
      applyUpdatedCourse(data.course);
      resetLessonForm();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const reorderLesson = async (lesson, index, direction) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= lessons.length) return;
    setBusy(true);
    setError('');
    try {
      const data = await adminRequest(`/api/admin/courses/lessons/${lesson.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ order: nextIndex + 1 }),
      });
      applyUpdatedCourse(data.course);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const removeLesson = async (lesson) => {
    if (!window.confirm(`Delete Part ${lesson.partNumber}: ${lesson.title}?`)) return;
    setBusy(true);
    setError('');
    try {
      const data = await adminRequest(`/api/admin/courses/lessons/${lesson.id}`, { method: 'DELETE' });
      applyUpdatedCourse(data.course);
      if (editingLessonId === lesson.id) resetLessonForm();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="sv-admin-course-manager">
      {error && <div className="sv-alert error" role="alert">{error}</div>}
      <div className="sv-course-track-tools">
        <label className="sv-course-field">
          <span>Course track</span>
          <select value={selectedCourse?.id || ''} onChange={(event) => setCourseId(event.target.value)} disabled={!courses.length}>
            {courses.map((course) => <option value={course.id} key={course.id}>{course.title}{course.description ? ` — ${course.description}` : ''}</option>)}
          </select>
        </label>
        <form className="sv-course-track-create" onSubmit={createTrack}>
          <label className="sv-course-field">
            <span>Add a course track</span>
            <input value={courseName} onChange={(event) => setCourseName(event.target.value)} maxLength={80} placeholder="e.g. Modern Tech Workflows" required />
          </label>
          <button type="submit" className="btn btn-outline" disabled={busy}>
            <Plus size={14} /> Add track
          </button>
        </form>
        <button type="button" className="btn btn-outline" onClick={() => loadCourses().catch((requestError) => setError(requestError.message))} disabled={busy}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      <div className="sv-course-management-grid">
        <section className="sv-admin-panel">
          <div className="sv-admin-panel-heading">
            <div>
              <h2>{editingLessonId ? 'Edit lesson' : 'Publish a lesson'}</h2>
              <p>Upload an MP4, WebM, or Ogg file up to 100 MB, or use a direct HTTPS video URL.</p>
            </div>
            {editingLessonId && <button type="button" className="btn btn-ghost" aria-label="Cancel lesson edit" onClick={resetLessonForm}><X size={15} /></button>}
          </div>
          <form className="sv-course-lesson-form" onSubmit={saveLesson}>
            <label className="sv-course-field">
              <span>Part number</span>
              <input type="number" min="1" max="999" step="1" value={partNumber} onChange={(event) => setPartNumber(event.target.value)} required />
            </label>
            <label className="sv-course-field">
              <span>Lesson title</span>
              <input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={160} required />
            </label>
            <label className="sv-course-field">
              <span>Lesson description / notes</span>
              <textarea value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={6000} rows={5} />
            </label>
            <label className="sv-course-field">
              <span>Video file</span>
              <input
                ref={fileInput}
                type="file"
                accept=".mp4,.webm,.ogg,video/mp4,video/webm,video/ogg"
                onChange={(event) => setVideoFile(event.target.files?.[0] || null)}
              />
            </label>
            {editingLessonId && !videoFile && !videoUrl && (
              <p className="sv-course-current-video">No new file or URL means the existing lesson video will be kept.</p>
            )}
            <label className="sv-course-field">
              <span>Or video URL (MP4, WebM, OGG, or YouTube)</span>
              <input type="url" value={videoUrl} onChange={(event) => setVideoUrl(event.target.value)} placeholder="https://www.youtube.com/watch?v=XXXXXXXXXXX" />
            </label>
            <button type="submit" className="btn btn-primary" disabled={busy || loading || !selectedCourse}>
              {busy ? 'Saving…' : editingLessonId ? 'Save lesson' : 'Publish lesson'}
            </button>
          </form>
        </section>

        <section className="sv-admin-panel">
          <div className="sv-admin-panel-heading">
            <div>
              <h2>Published parts</h2>
              <p>{selectedCourse ? `${selectedCourse.title} · ${lessons.length} lesson${lessons.length === 1 ? '' : 's'}` : 'Select a course track.'}</p>
            </div>
          </div>
          {loading ? (
            <p role="status">Loading course tracks…</p>
          ) : (
            <div className="sv-admin-lesson-list">
              {lessons.map((lesson, index) => (
                <article className="sv-admin-lesson-row" key={lesson.id}>
                  <div className="sv-admin-lesson-copy">
                    <span>Part {lesson.partNumber}</span>
                    <strong>{lesson.title}</strong>
                    <small>{lesson.videoUrl.startsWith('/api/courses/videos/') ? 'Uploaded video' : 'HTTPS video URL'}</small>
                  </div>
                  <div className="sv-admin-lesson-actions">
                    <button type="button" className="btn btn-ghost" disabled={busy || index === 0} aria-label={`Move ${lesson.title} up`} onClick={() => reorderLesson(lesson, index, -1)}><ArrowUp size={14} /></button>
                    <button type="button" className="btn btn-ghost" disabled={busy || index === lessons.length - 1} aria-label={`Move ${lesson.title} down`} onClick={() => reorderLesson(lesson, index, 1)}><ArrowDown size={14} /></button>
                    <button type="button" className="btn btn-outline" disabled={busy} onClick={() => editLesson(lesson)}><Pencil size={14} /> Edit</button>
                    <button type="button" className="btn btn-ghost" disabled={busy} aria-label={`Delete ${lesson.title}`} onClick={() => removeLesson(lesson)}><Trash2 size={14} /></button>
                  </div>
                </article>
              ))}
              {!lessons.length && <p className="sv-admin-course-empty">No parts have been published for this course yet.</p>}
            </div>
          )}
        </section>
      </div>
    </section>
  );
}
