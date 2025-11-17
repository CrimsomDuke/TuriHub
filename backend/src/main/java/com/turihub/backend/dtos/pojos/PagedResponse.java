package com.turihub.backend.dtos.pojos;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PagedResponse<T> {
    private List<T> content;
    private int pageNumber;
    private int pageSize;
    private long totalElements;
    private int totalPages;
    private boolean last;
    private boolean isSuccess;
    private String errorMessage = "";

    public int getTotalPages() {
        if(pageSize == 0) return 0;
        return (int) Math.ceil((double) totalElements / pageSize);
    }
}

