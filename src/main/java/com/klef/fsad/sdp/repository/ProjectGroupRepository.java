package com.klef.fsad.sdp.repository;

import com.klef.fsad.sdp.model.ProjectGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ProjectGroupRepository extends JpaRepository<ProjectGroup, Long> {
}
