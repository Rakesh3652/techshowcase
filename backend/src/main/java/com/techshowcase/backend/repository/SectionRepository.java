package com.techshowcase.backend.repository;

import com.techshowcase.backend.entity.Section;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SectionRepository extends JpaRepository<Section, Long> {
    List<Section> findByProjectId(Long projectId);
    void deleteByProjectId(Long projectId);
}