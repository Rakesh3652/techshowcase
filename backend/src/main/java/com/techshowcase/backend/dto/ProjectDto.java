package com.techshowcase.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProjectDto {
    private Long id;
    private String title;
    private String summary;
    private String github;
    private String demo;
    private String visibility;
    private Long authorId;
    private String authorName;
    private List<SectionDto> sections;
}