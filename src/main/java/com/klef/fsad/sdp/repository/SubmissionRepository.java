package com.klef.fsad.sdp.repository;

import com.klef.fsad.sdp.model.Submission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface SubmissionRepository extends JpaRepository<Submission, Long> {
    Optional<Submission> findByGroupIdAndMilestoneId(Long groupId, Long milestoneId);
    List<Submission> findByGroupId(Long groupId);
}
