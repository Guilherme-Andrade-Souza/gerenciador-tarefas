const input = document.querySelector('#taskInput');
const addButton = document.querySelector('#addButton');
const taskList = document.querySelector('#taskList');

const API_URL = "http://localhost:8080/api/tasks";

// --- Função de Renderização (Correta) ---
function renderizarTarefa(task){
    const newLiTask = document.createElement("li");
    newLiTask.setAttribute('data-id', task.id);

    const textSpan = document.createElement('span');
    textSpan.textContent = task.text;

    if (task.completed) {
        textSpan.classList.add('completed');
    }

    const completeButton = document.createElement('button');
    completeButton.textContent = 'Concluir';
    completeButton.classList.add('complete-btn');

    const deleteButton = document.createElement('button');
    deleteButton.textContent = 'Excluir';
    deleteButton.classList.add('delete-btn');

    // Eventos
    completeButton.addEventListener('click', () => { atualizarTarefa(task, textSpan)});
    deleteButton.addEventListener('click', () => { excluirTarefa(task.id, newLiTask)});

    newLiTask.appendChild(textSpan);
    newLiTask.appendChild(completeButton);
    newLiTask.appendChild(deleteButton);

    taskList.appendChild(newLiTask);
}

// --- Função GET (Corrigida) ---
async function carregarTarefas() {
    taskList.innerHTML = '';

    try {
        // CORREÇÃO: reponse -> response
        const response = await fetch(API_URL);
        if (!response.ok){
            throw new Error("Erro ao buscar tarefa: " + response.statusText);
        }

        const tasks = await response.json();

        // CORREÇÃO: tasks.array.forEach -> tasks.forEach
        tasks.forEach(task => {
            renderizarTarefa(task);
        });

    } catch (error) {
        console.error("Falha na requisição GET:", error);
        alert("Não foi possível carregar as tarefas.");
    }
}

// --- Função POST (Corrigida) ---
async function adicionarTarefas() {
    // CORREÇÃO: input.ariaValueMax -> input.value
    const taskText = input.value;

    if (taskText.trim() === ''){
        alert("Por favor insira uma tarefa.");
        return;
    }

    const newTask = {
        text: taskText,
        completed: false
    };

    try {
        // CORREÇÃO: fecth -> fetch
        const response = await fetch( API_URL,{
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(newTask)
        });

        if(!response.ok){
            throw new Error('Erro ao adicionar tarefa.');
        }

        const taskCriada = await response.json();

        renderizarTarefa(taskCriada);

        input.value = '';
        input.focus();
    } catch(error){
        console.error("Falha na requisição POST: ", error); // Trocado para console.error
        alert("Erro em adicionar tarefa.")
    }
}

// --- Função DELETE (Correta) ---
async function excluirTarefa(id, liElemento) {
    if(!confirm("Tem certeza que deseja excluir esta tarefa?")){
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if(!response.ok){
            throw new Error("Erro ao excluir a tarefa.");
        }

        taskList.removeChild(liElemento);
    } catch (error) {
        console.error("Falha na requisição DELETE: ", error);
        alert("Não foi possível excluir a tarefa.");
    }
}

// --- Função PUT (Corrigida) ---
async function atualizarTarefa(task, textSpan) {
    const novoStatus = !task.completed;

    // CORREÇÃO: tarefaAtualiza -> tarefaAtualizada
    const tarefaAtualizada = {
        id: task.id,
        text: task.text,
        completed: novoStatus
    }

    try {
        const response = await fetch(`${API_URL}/${task.id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(tarefaAtualizada) // Agora corresponde
        });

        if (!response.ok) {
            throw new Error('Erro ao atualizar tarefa.');
        }

        textSpan.classList.toggle('completed');
        task.completed = novoStatus;

    } catch (error) {
        console.error("Falha na requisição PUT:", error);
        alert("Não foi possível atualizar a tarefa.");
    }
}

// --- Eventos Iniciais (Corretos) ---
document.addEventListener('DOMContentLoaded', () =>{
    carregarTarefas();
});

addButton.addEventListener('click', () => {
    adicionarTarefas();
})