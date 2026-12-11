package io.bootify.my_app.DTO;


public class CreateHiba {
    private String location;
    private String category;
    private String description;

    public CreateHiba(String location, String category, String description) {
        this.location = location;
        this.category = category;
        this.description = description;
    }

    public CreateHiba() {}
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

}
