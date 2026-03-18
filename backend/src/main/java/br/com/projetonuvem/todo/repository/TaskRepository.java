package br.com.projetonuvem.todo.repository;

import br.com.projetonuvem.todo.model.Task;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskRepository extends JpaRepository<Task, Long> {
}
