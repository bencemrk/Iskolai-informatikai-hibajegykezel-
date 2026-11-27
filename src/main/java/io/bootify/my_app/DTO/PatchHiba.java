package io.bootify.my_app.DTO;

public class PatchHiba {

    private String location;
    private String category;
    private String description;
    private String statusz;

    public PatchHiba(String location, String category, String description, String statusz) {
        this.location = location;
        this.category = category;
        this.description = description;
        this.statusz = statusz;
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
