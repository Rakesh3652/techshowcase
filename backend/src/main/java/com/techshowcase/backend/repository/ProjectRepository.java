package com.techshowcase.backend.repository;

import com.techshowcase.backend.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {
    List<Project> findByAuthorId(Long authorId);
    List<Project> findByVisibility(String visibility);
}