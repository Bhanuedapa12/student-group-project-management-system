package com.klef.fsad.sdp.services;

import com.klef.fsad.sdp.model.*;
import java.util.List;

public interface AdminService {
    Admin loginAdmin(String username, String password);
    Admin registerAdmin(Admin admin);
    
    // Project operations
    Project createProject(Project project, Long adminId);
    List<Project> getAllProjects();
    Project getProjectById(Long id);
    
    // Milestone operations
    Milestone createMilestone(Milestone milestone, Long projectId);
    List<Milestone> getMilestonesByProjectId(Long projectId);
    
    // Group operations
    ProjectGroup createGroup(String name, Long projectId, List<Long> studentIds);
    List<ProjectGroup> getAllGroups();
    ProjectGroup getGroupById(Long id);
    
    // Submissions and Grading operations
    List<Submission> getAllSubmissions();
    Submission getSubmissionById(Long id);
    Submission gradeSubmission(Long submissionId, String grade, String feedback);
    
    // Student operations
    List<Student> getAllStudents();
    List<Student> getUnassignedStudents();
}
