package com.asymmetrix.grc;

import javax.persistence.AttributeConverter;
import javax.persistence.Converter;

@Converter(autoApply = true)
public class StringToLongConverter implements AttributeConverter<String, Long> {

    @Override
    public Long convertToDatabaseColumn(String attribute) {
        return attribute != null ? Long.parseLong(attribute) : null;
    }

    @Override
    public String convertToEntityAttribute(Long dbData) {
        return dbData != null ? dbData.toString() : null;
    }
}
