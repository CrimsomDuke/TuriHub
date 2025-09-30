package com.turihub.backend.interfaces.mapping;

public interface CustomMapping<Model, DTO>{
    public Model mapFromModel(Model dto);
    public DTO mapFromDTO(Model model);
}
