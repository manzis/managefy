const fs = require('fs');
const path = require('path');

const filesToUpdate = [
  'c:/Users/itsme/Documents/managefy/src/app/api/tasks/create/route.js',
  'c:/Users/itsme/Documents/managefy/src/app/api/tasks/addTask/route.js',
  'c:/Users/itsme/Documents/managefy/src/app/api/tasks/statusUpdate/[id]/route.js',
  'c:/Users/itsme/Documents/managefy/src/app/api/tasks/priorityUpdate/[id]/route.js',
  'c:/Users/itsme/Documents/managefy/src/app/api/tasks/titleUpdate/[id]/route.js',
  'c:/Users/itsme/Documents/managefy/src/app/api/tasks/startDate_update/[id]/route.js',
  'c:/Users/itsme/Documents/managefy/src/app/api/tasks/endDate_update/[id]/route.js',
  'c:/Users/itsme/Documents/managefy/src/app/api/tasks/approvalUpdate/[id]/route.js',
  'c:/Users/itsme/Documents/managefy/src/app/api/tasks/assigneesUpdate/[id]/route.js'
];

filesToUpdate.forEach(file => {
  if (!fs.existsSync(file)) return;
  let content = fs.readFileSync(file, 'utf8');

  // Replace role === 'company' with role === 'admin'
  content = content.replace(/role === 'company'/g, "role === 'admin'");

  fs.writeFileSync(file, content, 'utf8');
  console.log('Updated', file);
});
