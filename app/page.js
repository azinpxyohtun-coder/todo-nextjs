// 🚨 Next.js App Router မှာ useState/useEffect သုံးရင် ဒီ directive ကို မဖြစ်မနေ ထည့်ရပါမယ်။
"use client"; 

import { useState, useEffect } from 'react';

// 1. 🎨 styles Object ကို Component ရဲ့ အပြင်ဘက်မှာ သတ်မှတ်ခြင်း (Reference Error ဖြေရှင်းရန်)
const styles = {
  container: { 
    maxWidth: '500px', 
    margin: '50px auto', 
    padding: '20px', 
    fontFamily: 'sans-serif',
    boxShadow: '0 4px 10px rgba(0, 0, 0, 0.1)',
    borderRadius: '8px'
  },
  title: { 
    textAlign: 'center', 
    marginBottom: '25px', 
    color: '#0070f3' 
  },
  inputGroup: { 
    display: 'flex', 
    gap: '10px', 
    marginBottom: '20px' 
  },
  input: { 
    flex: 1, 
    padding: '10px', 
    fontSize: '16px', 
    border: '1px solid #ccc',
    borderRadius: '4px'
  },
  addBtn: { 
    padding: '10px 15px', 
    cursor: 'pointer', 
    fontSize: '16px',
    backgroundColor: '#0070f3',
    color: 'white',
    border: 'none',
    borderRadius: '4px'
  },
  list: { 
    listStyle: 'none', 
    padding: 0 
  },
  listItem: { 
    display: 'flex', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    padding: '12px 0', 
    borderBottom: '1px solid #eee'
  },
  taskText: { 
    flex: 1, 
    marginRight: '10px',
    fontSize: '1em'
  },
  dateTime: {
    fontSize: '0.75em',
    color: '#888',
    whiteSpace: 'nowrap'
  },
  deleteBtn: { 
    background: 'transparent', 
    border: 'none', 
    cursor: 'pointer', 
    fontSize: '18px',
    color: '#ff4d4d',
    marginLeft: '10px'
  }
};

// Date Object ကို လူဖတ်နိုင်သော ပုံစံသို့ ပြောင်းလဲပေးသည့် Function
const formatDateTime = (dateObj) => {
    if (!(dateObj instanceof Date) || isNaN(dateObj)) {
        return "Invalid Date";
    }
    // Date/Time ပုံစံကို Client ရဲ့ Local settings အတိုင်း ပြောင်းလဲ
    const datePart = dateObj.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
    const timePart = dateObj.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
    return `${datePart} | ${timePart}`;
};


export default function Todo() {
  const [task, setTask] = useState("");
  
  // tasks ကို ကနဦး array အလွတ် သတ်မှတ်ထားခြင်း (Hydration Error ရှောင်ရန်)
  const [tasks, setTasks] = useState([]); 
  const [isLoaded, setIsLoaded] = useState(false); // Data Load ပြီးပြီလား သိရန်


  // 2. 💾 Component စတက်လာရင် Local Storage ကနေ Data Load လုပ်ခြင်း (Hydration ဖြေရှင်းရန်)
  useEffect(() => {
    if (typeof window !== 'undefined') {
        const savedTasks = localStorage.getItem('todo-tasks');
        if (savedTasks) {
            const parsedTasks = JSON.parse(savedTasks).map(task => ({
                ...task,
                // Local Storage ကနေရတဲ့ String ကို Date Object ပြန်ပြောင်း
                createdAt: new Date(task.createdAt) 
            }));
            setTasks(parsedTasks);
        }
    }
    setIsLoaded(true); // Data Load ပြီးဆုံးကြောင်း မှတ်သား
  }, []); 

  
  // 3. 🔄 Task Array ပြောင်းလဲတိုင်း Local Storage ထဲကို ပြန်သိမ်းခြင်း
  useEffect(() => {
    if (isLoaded) { // Load ပြီးမှသာ Save လုပ်ပါ
        // Date Object တွေကို Local Storage အတွက် String (ISO String) အဖြစ် ပြောင်းလဲ
        const tasksToSave = tasks.map(task => ({
            ...task,
            createdAt: task.createdAt.toISOString() 
        }));
        localStorage.setItem('todo-tasks', JSON.stringify(tasksToSave));
    }
  }, [tasks, isLoaded]); 
  
  
  // Task အသစ်တစ်ခု ထည့်သွင်းခြင်း
  const addTask = () => {
    if (!task.trim()) return;

    const newTask = {
      id: Date.now(),
      text: task,
      completed: false,
      createdAt: new Date(), 
    };

    setTasks([newTask, ...tasks]);
    setTask("");
  };
  
  // Task တစ်ခုကို ဖျက်ခြင်း
  const deleteTask = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
  };
  

  // 4. ⌛ Loading State ပြသခြင်း (Hydration Error ရှောင်ရန် အရေးကြီးဆုံးအချက်)
  // isLoaded true မဖြစ်မချင်း Loading ပြခြင်းဖြင့် Server/Client HTML ကွဲလွဲမှုကို ရှောင်ရှား
  if (!isLoaded) {
      return (
          <div style={styles.container}>
            <h1 style={styles.title}>Loading Tasks...</h1>
          </div>
      );
  }


  return (
    <div style={styles.container}>
      <h1 style={styles.title}>To-Do List</h1>

      {/* Input နှင့် Add ခလုတ် */}
      <div style={styles.inputGroup}>
        <input
          style={styles.input}
          type="text"
          placeholder="Enter a new task..."
          value={task}
          onChange={(e) => setTask(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') addTask(); }}
        />
        <button style={styles.addBtn} onClick={addTask}>
          Add Task
        </button>
      </div>

      {/* Todo List ပြသခြင်း */}
      <ul style={styles.list}>
        {tasks.map((todo) => (
          <li key={todo.id} style={styles.listItem}>
            
            <span style={styles.taskText}>
              {todo.text}
            </span>
            
            {/* formatDateTime function ကို သုံးပြီး Date/Time ပြသခြင်း */}
            <span style={styles.dateTime}>
              {formatDateTime(todo.createdAt)}
            </span>

            <button 
              style={styles.deleteBtn} 
              onClick={() => deleteTask(todo.id)}
            >
              &times;
            </button>
          </li>
        ))}
      </ul>
      
      {tasks.length === 0 && (
          <p style={{ textAlign: 'center', color: '#888' }}>
              No tasks added yet. Start adding tasks!
          </p>
      )}
    </div>
  );
}