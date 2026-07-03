// ================= STATE =================
  // Tasks ko array me store kar rahe hain, har task ek object hai
  let tasks = [];
  let idCounter = 0; // har task ko unique id dene ke liye

  // ================= DOM SELECTORS =================
  const taskInput = document.getElementById('taskInput');
  const addBtn    = document.getElementById('addBtn');
  const taskList  = document.getElementById('taskList');

  // ================= FUNCTION: Render UI =================
  // Ye function poori list ko dobara screen par draw karta hai
  function renderTasks() {
    taskList.innerHTML = ""; // pehle list khali karo

    // agar koi task nahi hai to empty message dikhao
    if (tasks.length === 0) {
      taskList.innerHTML = `<li class="text-center text-slate-400 text-xs py-5">No tasks yet. Add one to get started! 🚀</li>`;
      return;
    }

    // LOOP: for...of loop se har task ka <li> banate hain
    for (const task of tasks) {
      const li = document.createElement('li');
      li.dataset.id = task.id; // id ko element se attach karo

      // Tailwind utility classes seedha yahan laga rahe hain
      li.className =
        "flex items-center justify-between gap-2.5 bg-bg border border-white/5 rounded-xl px-3.5 py-3 animate-fadeIn";

      // taskText span pe 'completed' hone par line-through + muted color
      const textClasses = task.completed
        ? "flex-1 text-sm break-words line-through text-slate-500"
        : "flex-1 text-sm break-words text-slate-200";

      li.innerHTML = `
        <span class="taskText ${textClasses}">${task.text}</span>
        <button class="edit p-1.5 rounded-lg text-base text-accent2 hover:bg-accent2/15 transition" title="Edit">✏️</button>
        <button class="check p-1.5 rounded-lg text-base text-green-500 hover:bg-green-500/15 transition" title="Complete">✔</button>
        <button class="del p-1.5 rounded-lg text-base text-red-500 hover:bg-red-500/15 transition" title="Delete">🗑</button>
      `;

      taskList.appendChild(li);
    }
  }

  // ================= FUNCTION: Add Task =================
  function addTask() {
    const value = taskInput.value.trim();

    // agar input khali hai to SweetAlert warning dikhao
    if (value === "") {
      Swal.fire({
        icon: 'warning',
        title: 'Empty Task',
        text: 'Please enter a task before adding.',
        confirmButtonColor: '#6366f1'
      });
      return;
    }

    // naya task object banao aur array me push karo
    idCounter++;
    tasks.push({
      id: idCounter,
      text: value,
      completed: false
    });

    taskInput.value = ""; // input khali kar do
    renderTasks();        // list ko dobara render karo

    Swal.fire({
      icon: 'success',
      title: 'Task Added',
      text: `"${value}" has been added to your list.`,
      confirmButtonColor: '#22c55e',
      timer: 1400,
      showConfirmButton: false
    });
  }

  // ================= FUNCTION: Toggle Complete =================
  function toggleComplete(id) {
    // LOOP: for...of loop se us task ko dhoondo jiski id match kare
    for (const task of tasks) {
      if (task.id === id) {
        task.completed = !task.completed;

        Swal.fire({
          icon: 'success',
          title: task.completed ? 'Task Completed 🎉' : 'Marked as Pending',
          text: `"${task.text}"`,
          timer: 1200,
          showConfirmButton: false
        });
        break; // task mil gaya, loop rok do
      }
    }
    renderTasks();
  }

  // ================= FUNCTION: Edit Task =================
  function editTask(id) {
    // pehle us task ko dhoondo jiska text edit karna hai
    let taskToEdit = null;
    for (const task of tasks) {
      if (task.id === id) {
        taskToEdit = task;
        break;
      }
    }
    if (!taskToEdit) return;

    // SweetAlert ka input popup - text field ke sath
    Swal.fire({
      title: 'Edit Task',
      input: 'text',
      inputValue: taskToEdit.text,
      inputPlaceholder: 'Update your task...',
      showCancelButton: true,
      confirmButtonText: 'Save Changes',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#6366f1',
      cancelButtonColor: '#334155',
      inputValidator: (value) => {
        // khali value save nahi hone dete
        if (!value || !value.trim()) {
          return 'Task cannot be empty';
        }
      }
    }).then((result) => {
      if (result.isConfirmed) {
        // for...of loop se dobara task dhoondo aur uska text update karo
        for (const task of tasks) {
          if (task.id === id) {
            task.text = result.value.trim();
            break;
          }
        }

        renderTasks();

        Swal.fire({
          icon: 'success',
          title: 'Task Updated',
          text: 'Your changes have been saved.',
          confirmButtonColor: '#22c55e',
          timer: 1300,
          showConfirmButton: false
        });
      }
    });
  }

  // ================= FUNCTION: Delete Task (jo aapko chahiye tha) =================
  function deleteTask(id) {
    // pehle us task ko dhoondo taake uska naam alert me dikha sakein
    let taskToDelete = null;
    for (const task of tasks) {
      if (task.id === id) {
        taskToDelete = task;
        break;
      }
    }
    if (!taskToDelete) return;

    // SweetAlert confirmation popup dikhao delete se pehle
    Swal.fire({
      icon: 'warning',
      title: 'Are you sure?',
      text: `"${taskToDelete.text}" will be permanently deleted.`,
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#334155'
    }).then((result) => {
      // agar user ne "Yes" pe click kiya tabhi delete hoga
      if (result.isConfirmed) {
        // filter() ek nayi array banata hai jisme wo id nahi hoti jo delete karni hai
        tasks = tasks.filter(function (task) {
          return task.id !== id;
        });

        renderTasks();

        Swal.fire({
          icon: 'success',
          title: 'Deleted!',
          text: 'The task has been removed from your list.',
          confirmButtonColor: '#6366f1',
          timer: 1300,
          showConfirmButton: false
        });
      }
    });
  }

  // ================= EVENT LISTENERS =================

  // Add button click event
  addBtn.addEventListener('click', addTask);

  // Enter key se bhi add ho jaye
  taskInput.addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
      addTask();
    }
  });

  // Event Delegation: taskList par ek hi listener lagaya hai
  // taake har naye li/button ke liye alag se listener na lagana pade
  taskList.addEventListener('click', function (e) {
    const li = e.target.closest('li');
    if (!li) return;
    const id = Number(li.dataset.id);

    if (e.target.classList.contains('edit')) {
      editTask(id);
    }

    if (e.target.classList.contains('check')) {
      toggleComplete(id);
    }

    if (e.target.classList.contains('del')) {
      deleteTask(id);
    }
  });

  // Shuru me ek dafa render kar do (empty state dikhane ke liye)
  renderTasks();
