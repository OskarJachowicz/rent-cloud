package bnabd.backend.entity;

public enum PropertyCategory {
    APARTMENT("Apartamenty"),
    LUXURY("Luksusowe"),
    CITY_CENTER("Centrum"),
    WORK_FRIENDLY("Przyjazne do pracy"),
    POOL("Basen");

    private final String label;

    PropertyCategory(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}