package com.klef.fsad.sdp.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "project_group_table")
public class ProjectGroup {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name; // e.g., "Group A"

    @ManyToOne
    @JoinColumn(name = "project_id")
    private Project project; // The project assigned to this group

    @OneToMany(mappedBy = "group")
    @com.fasterxml.jackson.annotation.JsonIgnoreProperties("group")
    private List<Student> members; // Students belonging to this group

    @Column(nullable = false)
    private LocalDateTime createdAt;

    // Default Constructor
    public ProjectGroup() {
    }

    // Parameterized Constructor
    public ProjectGroup(Long id, String name, Project project, List<Student> members, LocalDateTime createdAt) {
        this.id = id;
        this.name = name;
        this.project = project;
        this.members = members;
        this.createdAt = createdAt;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Project getProject() {
        return project;
    }

    public void setProject(Project project) {
        this.project = project;
    }

    public List<Student> getMembers() {
        return members;
    }

    public void setMembers(List<Student> members) {
        this.members = members;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
