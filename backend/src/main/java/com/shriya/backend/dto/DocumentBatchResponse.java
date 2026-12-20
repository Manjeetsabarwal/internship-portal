package com.shriya.backend.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class DocumentBatchResponse {
    private Long batchId;
    private String status;
    private Integer total;
    private Integer processed;
    private Integer succeeded;
    private Integer failed;
}
