package com.resumeanalyzer.api.repository;

import com.resumeanalyzer.api.model.JobMatch;
import com.resumeanalyzer.api.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface JobMatchRepository extends JpaRepository<JobMatch, Long> {
    List<JobMatch> findByUserOrderByMatchDateDesc(User user);
}
