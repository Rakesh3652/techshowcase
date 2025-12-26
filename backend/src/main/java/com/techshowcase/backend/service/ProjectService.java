package com.techshowcase.backend.service;

import com.techshowcase.backend.dto.ProjectDto;
import com.techshowcase.backend.dto.SectionDto;
import com.techshowcase.backend.entity.Project;
import com.techshowcase.backend.entity.Section;
import com.techshowcase.backend.entity.User;
import com.techshowcase.backend.exception.ProjectNotFoundException;
import com.techshowcase.backend.exception.UserNotFoundException;
import com.techshowcase.backend.repository.ProjectRepository;
import com.techshowcase.backend.repository.SectionRepository;
import com.techshowcase.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProjectService {
    
    @Autowired
    private ProjectRepository projectRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private SectionRepository sectionRepository;
    
    @Transactional
    public ProjectDto createProject(ProjectDto projectDto, Long userId) {
        User author = userRepository.findById(userId)
            .orElseThrow(() -> new UserNotFoundException("User not found with id: " + userId));
        
        Project project = new Project();
        project.setTitle(projectDto.getTitle());
        project.setSummary(projectDto.getSummary());
        project.setGithub(projectDto.getGithub());
        project.setDemo(projectDto.getDemo());
        project.setVisibility(projectDto.getVisibility() != null ? projectDto.getVisibility() : "public");
        project.setAuthor(author);
        
        Project savedProject = projectRepository.save(project);
        
        if (projectDto.getSections() != null && !projectDto.getSections().isEmpty()) {
            for (SectionDto sectionDto : projectDto.getSections()) {
                Section section = new Section();
                section.setTitle(sectionDto.getTitle());
                section.setContent(sectionDto.getContent());
                section.setProject(savedProject);
                sectionRepository.save(section);
            }
        }
        
        return convertToDto(savedProject);
    }
    
    public List<ProjectDto> getAllProjects() {
        List<Project> projects = projectRepository.findAll();
        return projects.stream()
            .map(this::convertToDto)
            .collect(Collectors.toList());
    }
    
    public ProjectDto getProjectById(Long id) {
        Project project = projectRepository.findById(id)
            .orElseThrow(() -> new ProjectNotFoundException("Project not found with id: " + id));
        return convertToDto(project);
    }
    
    public List<SectionDto> getCombinedSections(Long projectId) {
        Project project = projectRepository.findById(projectId)
            .orElseThrow(() -> new ProjectNotFoundException("Project not found with id: " + projectId));
        
        List<Section> sections = sectionRepository.findByProjectId(projectId);
        return sections.stream()
            .map(this::convertSectionToDto)
            .collect(Collectors.toList());
    }
    
    @Transactional
    public ProjectDto updateProject(Long projectId, ProjectDto projectDto, Long userId) {
        Project project = projectRepository.findById(projectId)
            .orElseThrow(() -> new ProjectNotFoundException("Project not found with id: " + projectId));
        
        if (!project.getAuthor().getId().equals(userId)) {
            throw new IllegalStateException("You are not authorized to update this project");
        }
        
        project.setTitle(projectDto.getTitle());
        project.setSummary(projectDto.getSummary());
        project.setGithub(projectDto.getGithub());
        project.setDemo(projectDto.getDemo());
        project.setVisibility(projectDto.getVisibility());
        
        // Delete old sections
        sectionRepository.deleteByProjectId(projectId);
        
        // Add new sections
        if (projectDto.getSections() != null && !projectDto.getSections().isEmpty()) {
            for (SectionDto sectionDto : projectDto.getSections()) {
                Section section = new Section();
                section.setTitle(sectionDto.getTitle());
                section.setContent(sectionDto.getContent());
                section.setProject(project);
                sectionRepository.save(section);
            }
        }
        
        Project updatedProject = projectRepository.save(project);
        return convertToDto(updatedProject);
    }
    
    private ProjectDto convertToDto(Project project) {
        ProjectDto dto = new ProjectDto();
        dto.setId(project.getId());
        dto.setTitle(project.getTitle());
        dto.setSummary(project.getSummary());
        dto.setGithub(project.getGithub());
        dto.setDemo(project.getDemo());
        dto.setVisibility(project.getVisibility());
        dto.setAuthorId(project.getAuthor().getId());
        dto.setAuthorName(project.getAuthor().getUsername());
        
        List<Section> sections = sectionRepository.findByProjectId(project.getId());
        dto.setSections(sections.stream()
            .map(this::convertSectionToDto)
            .collect(Collectors.toList()));
        
        return dto;
    }
    
    private SectionDto convertSectionToDto(Section section) {
        SectionDto dto = new SectionDto();
        dto.setId(section.getId());
         dto.setTitle(section.getTitle());
        dto.setContent(section.getContent());
        dto.setProjectId(section.getProject().getId());
        return dto;
    }
}