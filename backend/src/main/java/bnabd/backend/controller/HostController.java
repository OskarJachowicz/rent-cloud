package bnabd.backend.controller;

import bnabd.backend.dto.PropertyDto;
import bnabd.backend.service.PropertyService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/host")
@RequiredArgsConstructor
public class HostController {

    private final PropertyService propertyService;

    @GetMapping("/properties")
    public ResponseEntity<List<PropertyDto>> getMyProperties(Principal principal) {
        return ResponseEntity.ok(propertyService.getPropertiesByHostEmail(principal.getName()));
    }
}
