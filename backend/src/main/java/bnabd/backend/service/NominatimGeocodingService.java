package bnabd.backend.service;

import bnabd.backend.dto.GeocodingResult;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.web.util.UriComponentsBuilder;

import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;

@Service
public class NominatimGeocodingService {

    private static final String NOMINATIM_SEARCH_URL = "https://nominatim.openstreetmap.org/search";

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(8))
            .build();

    public GeocodingResult geocode(String address) {
        try {
            URI uri = UriComponentsBuilder.fromUriString(NOMINATIM_SEARCH_URL)
                    .queryParam("q", address)
                    .queryParam("format", "jsonv2")
                    .queryParam("limit", 1)
                    .queryParam("addressdetails", 1)
                    .build()
                    .encode()
                    .toUri();

            HttpRequest request = HttpRequest.newBuilder(uri)
                    .timeout(Duration.ofSeconds(12))
                    .header("Accept", "application/json")
                    .header("User-Agent", "RentCloud/1.0")
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                throw new IllegalArgumentException("Nie udalo sie zweryfikowac adresu.");
            }

            List<NominatimSearchResult> results = objectMapper.readerForListOf(NominatimSearchResult.class)
                    .readValue(response.body());

            if (results.isEmpty()) {
                throw new IllegalArgumentException("Nie znaleziono lokalizacji dla podanego adresu.");
            }

            NominatimSearchResult result = results.get(0);

            return new GeocodingResult(new BigDecimal(result.lat()), new BigDecimal(result.lon()));
        } catch (IllegalArgumentException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new IllegalArgumentException("Nie udalo sie zweryfikowac adresu.");
        }
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record NominatimSearchResult(String lat, String lon) {}
}
