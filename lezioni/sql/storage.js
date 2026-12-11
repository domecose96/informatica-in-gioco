/* Persistent state. Keep the existing key for compatibility with the deployed course. */
const storageKey='dilum-sql-course-v3';
const STORAGE_SCHEMA=1;
function loadCourseState(){
  let raw=null;try{raw=JSON.parse(localStorage.getItem(storageKey)||'null');}catch{}
  const object=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
  const prior=object(raw);
  return {...prior, schemaVersion:Math.max(STORAGE_SCHEMA,Number.isInteger(prior.schemaVersion)?prior.schemaVersion:0), drafts:object(prior.drafts), completed:object(prior.completed)};
}
let saved=loadCourseState();
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(saved));}catch{}}
// Existing task IDs and resume keys are unchanged. No historical flag may delete a student's work.
persist();
