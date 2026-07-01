package com.klef.fsad.sdp.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import java.time.LocalDateTime;

@Entity
@Table(name = "submission_table")
public class Submission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "group_id", nullable = false)
    private ProjectGroup group; // Group that submitted the work

    @ManyToOne
    @JoinColumn(name = "milestone_id", nullable = false)
    private Milestone milestone; // Milestone that this submission targets

    @Column(nullable = false)
    private String submissionUrl; // Link to project work (e.g. GitHub link)

    @Column(length = 1000)
    private String comments; // Notes added by students during submission

    @Column(nullable = false)
    private LocalDateTime submissionDate;

    @Column(nullable = false)
    private String status; // "SUBMITTED" or "GRADED"

    private String grade; // e.g. "A", "B", etc.

    @Column(length = 1000)
    private String feedback; // Feedback given by Teacher/Admin

    // Default Constructor
    public Submission() {
    }

    // Parameterized Constructor
    public Submission(Long id, ProjectGroup group, Milestone milestone, String submissionUrl, String comments, LocalDateTime submissionDate, String status, String grade, String feedback) {
        this.id = id;
        this.group = group;
        this.milestone = milestone;
        this.submissionUrl = submissionUrl;
        this.comments = comments;
        this.submissionDate = submissionDate;
        this.status = status;
        this.grade = grade;
        this.feedback = feedback;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public ProjectGroup getGroup() {
        return group;
    }

    public void setGroup(ProjectGroup group) {
        this.group = group;
    }

    public Milestone getMilestone() {
        return milestone;
    }

    public void setMilestone(Milestone milestone) {
        this.milestone = milestone;
    }

    public String getSubmissionUrl() {
        return submissionUrl;
    }

    public void setSubmissionUrl(String submissionUrl) {
        this.submissionUrl = submissionUrl;
    }

    public String getComments() {
        return comments;
    }

    public void setComments(String comments) {
        this.comments = comments;
    }

    public LocalDateTime getSubmissionDate() {
        return submissionDate;
    }

    public void setSubmissionDate(LocalDateTime submissionDate) {
        this.submissionDate = submissionDate;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getGrade() {
        return grade;
    }

    public void setGrade(String grade) {
        this.grade = grade;
    }

    public String getFeedback() {
        return feedback;
    }

    public void setFeedback(String feedback) {
        this.feedback = feedback;
    }
}
