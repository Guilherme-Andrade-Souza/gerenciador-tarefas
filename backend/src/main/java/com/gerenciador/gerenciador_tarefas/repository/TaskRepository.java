package com.gerenciador.gerenciador_tarefas.repository;

import com.gerenciador.gerenciador_tarefas.model.Task;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskRepository extends JpaRepository<Task, Long>{

}
