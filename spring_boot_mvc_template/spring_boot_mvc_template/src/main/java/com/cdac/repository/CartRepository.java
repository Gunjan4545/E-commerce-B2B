package com.cdac.repository;

import com.cdac.entity.Cart;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CartRepository extends JpaRepository<Cart, Long> {
    List<Cart> findByShopkeeperId(Long shopkeeperId);
    Optional<Cart> findByShopkeeperIdAndProductId(Long shopkeeperId, Long productId);
    void deleteByShopkeeperId(Long shopkeeperId);
}