// Opens a course source in the emulator (EXE programs with segments are supported natively).
function courseEditorUrl(index, mode, lesson, original, moduleTitle) {
  let source = original;
  if (!/^\s*\w+\s+SEGMENT\b/im.test(source) && !/^\s*org\s+/im.test(source)) {
    source = 'org 100h\n' + source;
  }
  const id = lesson.id + '-' + mode, activity = lesson.activities[mode] || {};
  const task = mode === 'practice' ? lesson.practice : mode === 'challenge' ? lesson.challenge : lesson.theory;
  sessionStorage.setItem('assembly.open.' + id, JSON.stringify({
    index, id: lesson.id, mode, title: lesson.title, moduleTitle, task, source, original,
    adapted: false, observe: mode === 'guide' ? lesson.observe : '',
    goal: mode === 'practice' ? lesson.expected : mode === 'challenge' ? lesson.goal : {},
    check: activity.check || null
  }));
  return '8086/index.html?corso=' + id;
}

function openCourseEditor(...args) { location.assign(courseEditorUrl(...args)); }
