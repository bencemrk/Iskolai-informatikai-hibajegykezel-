package io.bootify.my_app.Model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Hiba {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String location;
    private String category;
    private String description;
    private String statusz;

    public Hiba() {
    }

    public Hiba(Integer id, String location, String category, String description, String statusz) {
        this.id = id;
        this.location = location;
        this.category = category;
        this.description = description;
        this.statusz = statusz;
    }


    public Hiba(String location, String category, String description, String statusz) {
        this.location = location;
        this.category = category;
        this.description = description;
        this.statusz = statusz;
    }


    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getStatusz() {
        return statusz;
    }

    public void setStatusz(String statusz) {
        this.statusz = statusz;
    }
}
