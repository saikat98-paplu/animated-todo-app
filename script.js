const inputBox = document.getElementById("input-box");
const listContainer = document.getElementById("list-container");
const addButton = document.querySelector(".row button"); // Get the button
const datetimePicker = document.getElementById("datetime-picker");
const removeCompletedBtn = document.getElementById("remove-completed-btn");

// --- Event Listeners ---

// Add task when the "Add" button is clicked
addButton.addEventListener("click", addTask);

// Add task when Enter key is pressed in the input box
inputBox.addEventListener("keyup", function(event) {
    if (event.key === "Enter") {
        event.preventDefault();
        addTask();
    }
});

// Handle clicks on the task list (for completing or deleting tasks)
listContainer.addEventListener("click", function(e) {
    if (e.target.classList.contains("delete-btn")) {
        // Handle task deletion with animation
        const listItem = e.target.parentElement;
        listItem.classList.add("fade-out");

        // Wait for the animation to finish before removing the element
        listItem.addEventListener('animationend', () => {
            listItem.remove();
            saveData(); // Save data after the element is removed
        }, { once: true });
    } else if (e.target.closest("li")) {
        // Toggle the 'checked' class if the click is on an li or its content
        const targetLi = e.target.closest("li");
        targetLi.classList.toggle("checked");
        saveData();
    }
}, false);

// Clear all completed tasks when the "Clear Completed" button is clicked
removeCompletedBtn.addEventListener("click", clearCompletedTasks);


// --- Functions ---

function addTask() {
    const taskText = inputBox.value.trim();
    if (taskText === '') {
        alert("You must write something!");
        return; // Stop the function if input is empty
    }

    // Create the new list item
    const li = document.createElement("li");

    // Build the content with task text and optional date/time
    let contentHTML = taskText;
    const taskDateTimeValue = datetimePicker.value;

    if (taskDateTimeValue) {
        const selectedDate = new Date(taskDateTimeValue);
        const maxDate = new Date();
        maxDate.setDate(maxDate.getDate() + 2); // Go forward 2 days
        maxDate.setHours(23, 59, 59, 999); // Set time to the end of that day

        // Fallback validation in case the user bypasses the input's max attribute
        if (selectedDate > maxDate) {
            alert("You can only add tasks up to 2 days in the future.");
            datetimePicker.value = ""; // Clear the invalid date
            return;
        }

        const date = new Date(taskDateTimeValue);
        // Format the date for better readability
        const formattedDate = date.toLocaleString('en-US', {
            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true
        });
        contentHTML += `<span class="task-datetime">${formattedDate}</span>`;
    }

    li.innerHTML = contentHTML;
    li.classList.add("fade-in"); // Add class for fade-in animation

    // Create the delete button (span)
    const span = document.createElement("span");
    span.innerHTML = "\u00d7"; // "x" character
    span.className = "delete-btn"; // Add class for specific targeting
    li.appendChild(span);

    // Add the new task to the top of the list for better UX
    listContainer.prepend(li);

    // Clear input fields and save data
    inputBox.value = "";
    datetimePicker.value = "";
    saveData();
}

function clearCompletedTasks() {
    const completedTasks = listContainer.querySelectorAll("li.checked");

    if (completedTasks.length === 0) {
        alert("No completed tasks to clear.");
        return;
    }

    const animationPromises = [];

    completedTasks.forEach(task => {
        // Add fade-out class to trigger animation
        task.classList.add("fade-out");

        // Create a promise that resolves when the animation ends
        const promise = new Promise(resolve => {
            // Use { once: true } to auto-remove the listener after it fires
            task.addEventListener('animationend', () => resolve(task), { once: true });
        });
        animationPromises.push(promise);
    });

    // When all animations are finished...
    Promise.all(animationPromises).then(tasksToRemove => {
        tasksToRemove.forEach(task => task.remove()); // Remove all elements from the DOM
        saveData(); // Save the state once, after all removals
    });
}

function saveData() {
    localStorage.setItem("data", listContainer.innerHTML);
}

function showTasks() {
    listContainer.innerHTML = localStorage.getItem("data") || "";
}

function setDatetimePickerConstraints() {
    // Helper to format a date into YYYY-MM-DDTHH:mm for the datetime-local input.
    // This avoids timezone issues that can occur with .toISOString().
    const toLocalISOString = (date) => {
        const year = date.getFullYear();
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const day = date.getDate().toString().padStart(2, '0');
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    };

    const now = new Date();

    // Set min to the current time to prevent adding tasks in the past
    const minAttributeValue = toLocalISOString(now);

    // Set max to the end of the day, 2 days from now
    const maxDate = new Date(now);
    maxDate.setDate(now.getDate() + 2);
    maxDate.setHours(23, 59, 59, 999);
    const maxAttributeValue = toLocalISOString(maxDate);

    datetimePicker.min = minAttributeValue;
    datetimePicker.max = maxAttributeValue;
}

// Initial load
showTasks();
setDatetimePickerConstraints();