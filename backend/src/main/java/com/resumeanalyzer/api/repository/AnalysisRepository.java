package com.resumeanalyzer.api.repository;

import com.resumeanalyzer.api.model.Analysis;
import com.resumeanalyzer.api.model.Resume;
import com.resumeanalyzer.api.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AnalysisRepository extends JpaRepository<Analysis, Long> {
    List<Analysis> findByResumeOrderByAnalysisDateDesc(Resume resume);
    
    @Query("SELECT a FROM Analysis a WHERE a.resume.user = :user ORDER BY a.analysisDate DESC")
    List<Analysis> findByUserOrderByAnalysisDateDesc(@Param("user") User user);
}
