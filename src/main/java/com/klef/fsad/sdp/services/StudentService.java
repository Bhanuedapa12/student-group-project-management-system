package com.klef.fsad.sdp.services;

import com.klef.fsad.sdp.model.*;
import java.util.List;

public interface StudentService {
    Student loginStudent(String username, String password);
    Student registerStudent(Student student);
    Student getStudentById(Long id);
    
    // Group workspace retrieval
    ProjectGroup getStudentGroup(Long studentId);
    
    // Task operations
    Task createTask(Task task, Long groupId, Long assigneeId);
    Task updateTask(Long taskId, Task updatedTask);
    void deleteTask(Long taskId);
    List<Task> getTasksByGroupId(Long groupId);
    Task getTaskById(Long id);
    
    // Task Comment operations
    TaskComment addTaskComment(TaskComment comment, Long taskId);
    List<TaskComment> getCommentsByTaskId(Long taskId);
    
    // Submission operations
    Submission submitMilestone(Submission submission, Long groupId, Long milestoneId);
    List<Submission> getSubmissionsByGroupId(Long groupId);
    
    // Group Message (Chat) operations
    GroupMessage postMessage(GroupMessage message, Long groupId);
    List<GroupMessage> getMessagesByGroupId(Long groupId);
}
