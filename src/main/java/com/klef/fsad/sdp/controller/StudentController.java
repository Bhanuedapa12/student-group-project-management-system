package com.klef.fsad.sdp.controller;

import com.klef.fsad.sdp.model.*;
import com.klef.fsad.sdp.services.StudentService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/student")
public class StudentController {

    @Autowired
    private StudentService studentService;

    @GetMapping("/profile")
    public ResponseEntity<?> getStudentProfile(HttpServletRequest request) {
        try {
            Long studentId = (Long) request.getAttribute("userId");
            Student student = studentService.getStudentById(studentId);
            if (student == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Student not found");
            }
            return ResponseEntity.ok(student);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(e.getMessage());
        }
    }

    @GetMapping("/group")
    public ResponseEntity<?> getStudentGroup(HttpServletRequest request) {
        try {
            Long studentId = (Long) request.getAttribute("userId");
            ProjectGroup group = studentService.getStudentGroup(studentId);
            if (group == null) {
                return ResponseEntity.ok(Map.of("message", "You have not been assigned to any project group yet."));
            }
            return ResponseEntity.ok(group);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(e.getMessage());
        }
    }

    @GetMapping("/groups/{groupId}/tasks")
    public ResponseEntity<List<Task>> getGroupTasks(@PathVariable Long groupId) {
        return ResponseEntity.ok(studentService.getTasksByGroupId(groupId));
    }

    @PostMapping("/groups/{groupId}/tasks")
    public ResponseEntity<?> createTask(
            @PathVariable Long groupId,
            @RequestBody Task task,
            @RequestParam(required = false) Long assigneeId) {
        try {
            Task created = studentService.createTask(task, groupId, assigneeId);
            return ResponseEntity.ok(created);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @PutMapping("/groups/{groupId}/tasks/{taskId}")
    public ResponseEntity<?> updateTask(
            @PathVariable Long groupId,
            @PathVariable Long taskId,
            @RequestBody Task updatedTask) {
        try {
            Task updated = studentService.updateTask(taskId, updatedTask);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @DeleteMapping("/groups/{groupId}/tasks/{taskId}")
    public ResponseEntity<?> deleteTask(@PathVariable Long groupId, @PathVariable Long taskId) {
        try {
            studentService.deleteTask(taskId);
            return ResponseEntity.ok(java.util.Map.of("message", "Task deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @GetMapping("/tasks/{taskId}/comments")
    public ResponseEntity<List<TaskComment>> getTaskComments(@PathVariable Long taskId) {
        return ResponseEntity.ok(studentService.getCommentsByTaskId(taskId));
    }

    @PostMapping("/tasks/{taskId}/comments")
    public ResponseEntity<?> addTaskComment(
            @PathVariable Long taskId,
            @RequestBody TaskComment comment,
            HttpServletRequest request) {
        try {
            Long studentId = (Long) request.getAttribute("userId");
            Student student = studentService.getStudentById(studentId);
            if (student == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Student not found");
            }
            comment.setSenderName(student.getName());
            TaskComment created = studentService.addTaskComment(comment, taskId);
            return ResponseEntity.ok(created);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @GetMapping("/groups/{groupId}/submissions")
    public ResponseEntity<List<Submission>> getGroupSubmissions(@PathVariable Long groupId) {
        return ResponseEntity.ok(studentService.getSubmissionsByGroupId(groupId));
    }

    @PostMapping("/groups/{groupId}/submissions")
    public ResponseEntity<?> submitMilestone(
            @PathVariable Long groupId,
            @RequestParam Long milestoneId,
            @RequestBody Submission submission) {
        try {
            Submission created = studentService.submitMilestone(submission, groupId, milestoneId);
            return ResponseEntity.ok(created);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @GetMapping("/groups/{groupId}/messages")
    public ResponseEntity<List<GroupMessage>> getGroupMessages(@PathVariable Long groupId) {
        return ResponseEntity.ok(studentService.getMessagesByGroupId(groupId));
    }

    @PostMapping("/groups/{groupId}/messages")
    public ResponseEntity<?> postGroupMessage(
            @PathVariable Long groupId,
            @RequestBody GroupMessage message,
            HttpServletRequest request) {
        try {
            Long studentId = (Long) request.getAttribute("userId");
            String role = (String) request.getAttribute("userRole");
            Student student = studentService.getStudentById(studentId);
            if (student == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Student not found");
            }
            message.setSenderName(student.getName());
            message.setSenderRole(role != null ? role : "STUDENT");
            GroupMessage created = studentService.postMessage(message, groupId);
            return ResponseEntity.ok(created);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }
}
