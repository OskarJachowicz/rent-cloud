package bnabd.backend.repository;

import bnabd.backend.entity.HostRoleRequest;
import bnabd.backend.entity.HostRoleRequestStatus;
import bnabd.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HostRoleRequestRepository extends JpaRepository<HostRoleRequest, Long> {
    boolean existsByUserAndStatus(User user, HostRoleRequestStatus status);

    List<HostRoleRequest> findByUserOrderByCreatedAtDesc(User user);

    List<HostRoleRequest> findAllByOrderByCreatedAtDesc();
}
