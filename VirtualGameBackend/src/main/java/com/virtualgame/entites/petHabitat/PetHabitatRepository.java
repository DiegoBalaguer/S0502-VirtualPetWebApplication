package com.virtualgame.entites.petHabitat;

import com.virtualgame.entites.petAction.PetAction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PetHabitatRepository extends JpaRepository<PetHabitat, Long> {
    List<PetHabitat> findAllByParentId(Long parentId);

    @Query("SELECT pa FROM PetHabitat pa WHERE pa.parentId = :topId OR pa.Id IS NULL")
    List<PetHabitat> findAllTop(@Param("topId") Long topId);

    @Query("SELECT pa FROM PetHabitat pa WHERE pa.parentId <> :topId AND pa.Id IS NOT NULL")
    List<PetHabitat> findAllWithoutTop(@Param("topId") Long topId);
}


