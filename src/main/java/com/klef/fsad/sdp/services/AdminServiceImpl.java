package com.klef.fsad.sdp.services;

import com.klef.fsad.sdp.model.*;
import com.klef.fsad.sdp.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class AdminServiceImpl implements AdminService {

    @Autowired
    private AdminRepository adminRepository;

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private MilestoneRepository milestoneRepository;

    @Autowired
    private ProjectGroupRepository projectGroupRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private SubmissionRepository submissionRepository;

    @Override
    public Admin loginAdmin(String username, String password) {
        Optional<Admin> opt = adminRepository.findByUsername(username);
        if (opt.isPresent() && opt.get().getPassword().equals(password)) {
            return opt.get();
        }
        return null;
    }

    @Override
    public Admin registerAdmin(Admin admin) {
        admin.setRole("ADMIN");
        admin.setAccountStatus("ACTIVE");
        return adminRepository.save(admin);
    }

    @Override
    public Project createProject(Project project, Long adminId) {
        Admin admin = adminRepository.findById(adminId)
                .orElseThrow(() -> new RuntimeException("Admin not found with ID: " + adminId));
        project.setCreatedBy(admin);
        project.setCreatedAt(LocalDateTime.now());
        return projectRepository.save(project);
    }

    @Override
    public List<Project> getAllProjects() {
        return projectRepository.findAll();
    }

    @Override
    public Project getProjectById(Long id) {
        return projectRepository.findById(id).orElse(null);
    }

    @Override
    public Milestone createMilestone(Milestone milestone, Long projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found with ID: " + projectId));
        milestone.setProject(project);
        return milestoneRepository.save(milestone);
    }

    @Override
    public List<Milestone> getMilestonesByProjectId(Long projectId) {
        return milestoneRepository.findByProjectId(projectId);
    }

    @Override
    public ProjectGroup createGroup(String name, Long projectId, List<Long> studentIds) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found with ID: " + projectId));

        ProjectGroup group = new ProjectGroup();
        group.setName(name);
        group.setProject(project);
        group.setCreatedAt(LocalDateTime.now());
        ProjectGroup savedGroup = projectGroupRepository.save(group);

        List<Student> members = new ArrayList<>();
        if (studentIds != null) {
            for (Long sid : studentIds) {
                Student student = studentRepository.findById(sid)
                        .orElseThrow(() -> new RuntimeException("Student not found with ID: " + sid));
                student.setGroup(savedGroup);
                studentRepository.save(student);
                members.add(student);
            }
        }
        savedGroup.setMembers(members);
        return savedGroup;
    }

    @Override
    public List<ProjectGroup> getAllGroups() {
        return projectGroupRepository.findAll();
    }

    @Override
    public ProjectGroup getGroupById(Long id) {
        return projectGroupRepository.findById(id).orElse(null);
    }

    @Override
    public List<Submission> getAllSubmissions() {
        return submissionRepository.findAll();
    }

    @Override
    public Submission getSubmissionById(Long id) {
        return submissionRepository.findById(id).orElse(null);
    }

    @Override
    public Submission gradeSubmission(Long submissionId, String grade, String feedback) {
        Submission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new RuntimeException("Submission not found with ID: " + submissionId));
        submission.setGrade(grade);
        submission.setFeedback(feedback);
        submission.setStatus("GRADED");
        return submissionRepository.save(submission);
    }

    @Override
    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    @Override
    public List<Student> getUnassignedStudents() {
        return studentRepository.findByGroupIdIsNull();
    }
}
