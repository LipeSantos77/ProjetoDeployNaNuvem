package br.com.projetonuvem.todo.service;

import br.com.projetonuvem.todo.dto.CreateTaskRequest;
import br.com.projetonuvem.todo.dto.UpdateTaskRequest;
import br.com.projetonuvem.todo.exception.ResourceNotFoundException;
import br.com.projetonuvem.todo.model.Task;
import br.com.projetonuvem.todo.repository.TaskRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TaskService {

    private final TaskRepository taskRepository;

    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    public List<Task> findAll() {
        return taskRepository.findAll(Sort.by(Sort.Order.asc("completed"), Sort.Order.asc("dueAt"), Sort.Order.desc("id")));
    }

    public Task findById(Long id) {
        return taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tarefa não encontrada: " + id));
    }

    public Task create(CreateTaskRequest request) {
        Task task = new Task(request.getTitle().trim(), request.getDueAt());
        return taskRepository.save(task);
    }

    public Task update(Long id, UpdateTaskRequest request) {
        Task task = findById(id);

        if (request.getTitle() != null) {
            String title = request.getTitle().trim();
            if (title.isEmpty()) {
                throw new IllegalArgumentException("O título não pode ficar vazio.");
            }
            task.setTitle(title);
        }

        if (request.getCompleted() != null) {
            task.setCompleted(request.getCompleted());
        }

        task.setDueAt(request.getDueAt());

        return taskRepository.save(task);
    }

    public Task toggleCompleted(Long id) {
        Task task = findById(id);
        task.setCompleted(!task.getCompleted());
        return taskRepository.save(task);
    }

    public void delete(Long id) {
        Task task = findById(id);
        taskRepository.delete(task);
    }
}
