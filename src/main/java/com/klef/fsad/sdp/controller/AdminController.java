package com.klef.fsad.sdp.controller;

import com.klef.fsad.sdp.model.*;
import com.klef.fsad.sdp.services.AdminService;
import com.klef.fsad.sdp.services.StudentService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private AdminService adminService;

    @Autowired
    private StudentService studentService;

    @PostMapping("/projects")
    public ResponseEntity<?> createProject(@RequestBody Project project, HttpServletRequest request) {
        try {
            Long adminId = (Long) request.getAttribute("userId");
            Project created = adminService.createProject(project, adminId);
            return ResponseEntity.ok(created);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @GetMapping("/projects")
    public ResponseEntity<List<Project>> getAllProjects() {
        return ResponseEntity.ok(adminService.getAllProjects());
    }

    @PostMapping("/projects/{projectId}/milestones")
    public ResponseEntity<?> createMilestone(@PathVariable Long projectId, @RequestBody Milestone milestone) {
        try {
            Milestone created = adminService.createMilestone(milestone, projectId);
            return ResponseEntity.ok(created);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @GetMapping("/projects/{projectId}/milestones")
    public ResponseEntity<List<Milestone>> getMilestones(@PathVariable Long projectId) {
        return ResponseEntity.ok(adminService.getMilestonesByProjectId(projectId));
    }

    @PostMapping("/groups")
    public ResponseEntity<?> createGroup(@RequestBody Map<String, Object> body) {
        try {
            String name = (String) body.get("name");
            Long projectId = Long.valueOf(body.get("projectId").toString());
            List<?> rawStudentIds = (List<?>) body.get("studentIds");
            List<Long> studentIds = new ArrayList<>();
            if (rawStudentIds != null) {
                for (Object id : rawStudentIds) {
                    studentIds.add(Long.valueOf(id.toString()));
                }
            }
            ProjectGroup group = adminService.createGroup(name, projectId, studentIds);
            return ResponseEntity.ok(group);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @GetMapping("/groups")
    public ResponseEntity<List<ProjectGroup>> getAllGroups() {
        return ResponseEntity.ok(adminService.getAllGroups());
    }

    @GetMapping("/groups/{groupId}/progress")
    public ResponseEntity<?> getGroupProgress(@PathVariable Long groupId) {
        try {
            ProjectGroup group = adminService.getGroupById(groupId);
            if (group == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Group not found");
            }

            List<Task> tasks = studentService.getTasksByGroupId(groupId);
            long todoCount = tasks.stream().filter(t -> "TODO".equalsIgnoreCase(t.getStatus())).count();
            long inProgressCount = tasks.stream().filter(t -> "IN_PROGRESS".equalsIgnoreCase(t.getStatus())).count();
            long underReviewCount = tasks.stream().filter(t -> "UNDER_REVIEW".equalsIgnoreCase(t.getStatus())).count();
            long completedCount = tasks.stream().filter(t -> "COMPLETED".equalsIgnoreCase(t.getStatus())).count();

            List<Submission> submissions = studentService.getSubmissionsByGroupId(groupId);

            Map<String, Object> progress = new HashMap<>();
            progress.put("groupId", group.getId());
            progress.put("groupName", group.getName());
            progress.put("project", group.getProject());
            progress.put("members", group.getMembers());

            Map<String, Long> taskStatusCounts = new HashMap<>();
            taskStatusCounts.put("TODO", todoCount);
            taskStatusCounts.put("IN_PROGRESS", inProgressCount);
            taskStatusCounts.put("UNDER_REVIEW", underReviewCount);
            taskStatusCounts.put("COMPLETED", completedCount);
            progress.put("taskStatusCounts", taskStatusCounts);

            progress.put("submissions", submissions);

            return ResponseEntity.ok(progress);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(e.getMessage());
        }
    }

    @GetMapping("/submissions")
    public ResponseEntity<List<Submission>> getAllSubmissions() {
        return ResponseEntity.ok(adminService.getAllSubmissions());
    }

    @PostMapping("/submissions/{submissionId}/grade")
    public ResponseEntity<?> gradeSubmission(@PathVariable Long submissionId,
            @RequestBody Map<String, String> gradingData) {
        try {
            String grade = gradingData.get("grade");
            String feedback = gradingData.get("feedback");
            Submission graded = adminService.gradeSubmission(submissionId, grade, feedback);
            return ResponseEntity.ok(graded);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @GetMapping("/students")
    public ResponseEntity<List<Student>> getAllStudents() {
        return ResponseEntity.ok(adminService.getAllStudents());
    }

    @GetMapping("/students/unassigned")
    public ResponseEntity<List<Student>> getUnassignedStudents() {
        return ResponseEntity.ok(adminService.getUnassignedStudents());
    }
}
