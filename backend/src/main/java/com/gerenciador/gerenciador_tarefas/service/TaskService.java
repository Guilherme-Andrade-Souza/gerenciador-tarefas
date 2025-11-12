package com.gerenciador.gerenciador_tarefas.service;

import java.util.List;
import com.gerenciador.gerenciador_tarefas.model.Task;
import com.gerenciador.gerenciador_tarefas.repository.TaskRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import jakarta.persistence.EntityNotFoundException;

@Service
public class TaskService {

    private final TaskRepository taskRepository;

    @Autowired
    public TaskService(TaskRepository taskRepository){
        this.taskRepository = taskRepository;
    }

    //listar
    public List<Task> getAllTasks(){
        return taskRepository.findAll();
    }

    //criar
    public Task createTask(Task task){
        return taskRepository.save(task);
    }

    //atualizar
    public Task updateTask(Long id, Task taskDetail){
            Task tarefaExistente = taskRepository.findById(id).orElseThrow(() -> new EntityNotFoundException("A tarefa " + id + " não foi encontrada."));

            tarefaExistente.setText(taskDetail.getText());
            tarefaExistente.setCompleted(taskDetail.isCompleted());

            return taskRepository.save(tarefaExistente);
    }

    //deletar
    public void deleteTask(Long id) {
        if (!taskRepository.existsById(id)){
            throw new EntityNotFoundException("A tarefa " + id + " não foi encontrada.");
        }
        taskRepository.deleteById(id);
    }
}
