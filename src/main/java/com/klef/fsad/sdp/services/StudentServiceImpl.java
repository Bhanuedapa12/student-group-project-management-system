package com.klef.fsad.sdp.services;

import com.klef.fsad.sdp.model.*;
import com.klef.fsad.sdp.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class StudentServiceImpl implements StudentService {

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private ProjectGroupRepository projectGroupRepository;

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private TaskCommentRepository taskCommentRepository;

    @Autowired
    private SubmissionRepository submissionRepository;

    @Autowired
    private MilestoneRepository milestoneRepository;

    @Autowired
    private GroupMessageRepository groupMessageRepository;

    @Override
    public Student loginStudent(String username, String password) {
        Optional<Student> opt = studentRepository.findByUsername(username);
        if (opt.isPresent() && opt.get().getPassword().equals(password)) {
            return opt.get();
        }
        return null;
    }

    @Override
    public Student registerStudent(Student student) {
        student.setRole("STUDENT");
        student.setAccountStatus("ACTIVE");
        return studentRepository.save(student);
    }

    @Override
    public Student getStudentById(Long id) {
        return studentRepository.findById(id).orElse(null);
    }

    @Override
    public ProjectGroup getStudentGroup(Long studentId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found with ID: " + studentId));
        return student.getGroup();
    }

    @Override
    public Task createTask(Task task, Long groupId, Long assigneeId) {
        ProjectGroup group = projectGroupRepository.findById(groupId)
                .orElseThrow(() -> new RuntimeException("Group not found with ID: " + groupId));
        
        Student assignee = null;
        if (assigneeId != null) {
            assignee = studentRepository.findById(assigneeId)
                    .orElseThrow(() -> new RuntimeException("Assignee student not found with ID: " + assigneeId));
        }

        task.setGroup(group);
        task.setAssignedTo(assignee);
        task.setCreatedAt(LocalDateTime.now());
        if (task.getStatus() == null) {
            task.setStatus("TODO");
        }
        if (task.getPriority() == null) {
            task.setPriority("MEDIUM");
        }
        return taskRepository.save(task);
    }

    @Override
    public Task updateTask(Long taskId, Task updatedTask) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found with ID: " + taskId));

        task.setTitle(updatedTask.getTitle());
        task.setDescription(updatedTask.getDescription());
        task.setStatus(updatedTask.getStatus());
        task.setPriority(updatedTask.getPriority());
        task.setDueDate(updatedTask.getDueDate());

        if (updatedTask.getAssignedTo() != null && updatedTask.getAssignedTo().getId() != null) {
            Student assignee = studentRepository.findById(updatedTask.getAssignedTo().getId())
                    .orElseThrow(() -> new RuntimeException("Assignee not found"));
            task.setAssignedTo(assignee);
        } else {
            task.setAssignedTo(null);
        }

        return taskRepository.save(task);
    }

    @Override
    public void deleteTask(Long taskId) {
        // Delete all comments associated with the task first
        List<TaskComment> comments = taskCommentRepository.findByTaskIdOrderByTimestampAsc(taskId);
        taskCommentRepository.deleteAll(comments);
        // Delete task
        taskRepository.deleteById(taskId);
    }

    @Override
    public List<Task> getTasksByGroupId(Long groupId) {
        return taskRepository.findByGroupId(groupId);
    }

    @Override
    public Task getTaskById(Long id) {
        return taskRepository.findById(id).orElse(null);
    }

    @Override
    public TaskComment addTaskComment(TaskComment comment, Long taskId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found with ID: " + taskId));
        comment.setTask(task);
        comment.setTimestamp(LocalDateTime.now());
        return taskCommentRepository.save(comment);
    }

    @Override
    public List<TaskComment> getCommentsByTaskId(Long taskId) {
        return taskCommentRepository.findByTaskIdOrderByTimestampAsc(taskId);
    }

    @Override
    public Submission submitMilestone(Submission submission, Long groupId, Long milestoneId) {
        ProjectGroup group = projectGroupRepository.findById(groupId)
                .orElseThrow(() -> new RuntimeException("Group not found with ID: " + groupId));
        Milestone milestone = milestoneRepository.findById(milestoneId)
                .orElseThrow(() -> new RuntimeException("Milestone not found with ID: " + milestoneId));

        Optional<Submission> existing = submissionRepository.findByGroupIdAndMilestoneId(groupId, milestoneId);
        if (existing.isPresent()) {
            Submission existingSub = existing.get();
            existingSub.setSubmissionUrl(submission.getSubmissionUrl());
            existingSub.setComments(submission.getComments());
            existingSub.setSubmissionDate(LocalDateTime.now());
            existingSub.setStatus("SUBMITTED");
            existingSub.setGrade(null);
            existingSub.setFeedback(null);
            return submissionRepository.save(existingSub);
        } else {
            submission.setGroup(group);
            submission.setMilestone(milestone);
            submission.setSubmissionDate(LocalDateTime.now());
            submission.setStatus("SUBMITTED");
            return submissionRepository.save(submission);
        }
    }

    @Override
    public List<Submission> getSubmissionsByGroupId(Long groupId) {
        return submissionRepository.findByGroupId(groupId);
    }

    @Override
    public GroupMessage postMessage(GroupMessage message, Long groupId) {
        ProjectGroup group = projectGroupRepository.findById(groupId)
                .orElseThrow(() -> new RuntimeException("Group not found with ID: " + groupId));
        message.setGroup(group);
        message.setTimestamp(LocalDateTime.now());
        return groupMessageRepository.save(message);
    }

    @Override
    public List<GroupMessage> getMessagesByGroupId(Long groupId) {
        return groupMessageRepository.findByGroupIdOrderByTimestampAsc(groupId);
    }
}
