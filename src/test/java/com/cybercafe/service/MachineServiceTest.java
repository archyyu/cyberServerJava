package com.cybercafe.service;

import com.cybercafe.model.Area;
import com.cybercafe.model.Machine;
import com.cybercafe.model.exception.SurfException;
import com.cybercafe.repository.AreaRepository;
import com.cybercafe.repository.MachineRepository;
import com.cybercafe.repository.OnlineRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MachineServiceTest {

    @Mock
    private AreaRepository areaRepository;

    @Mock
    private MachineRepository machineRepository;

    @Mock
    private OnlineRepository onlineRepository;

    @InjectMocks
    private MachineService machineService;

    @Test
    void loadAreasReturnsAreasForNetbarInNameOrder() {
        List<Area> areas = List.of(this.area(1L, 1L, "Main Hall", 1));
        when(this.areaRepository.findByGidOrderByAreaNameAsc(1L)).thenReturn(areas);

        assertSame(areas, this.machineService.loadAreas(1L));
    }

    @Test
    void createAreaTrimsNameAndAssignsNetbar() throws SurfException {
        when(this.areaRepository.existsByGidAndAreaNameIgnoreCase(1L, "Main Hall")).thenReturn(false);
        when(this.areaRepository.save(any(Area.class))).thenAnswer(invocation -> {
            Area area = invocation.getArgument(0);
            area.setAreaId(10L);
            return area;
        });

        Area result = this.machineService.createArea(1L, "  Main Hall  ", 2);

        assertEquals(10L, result.getAreaId());
        assertEquals(1L, result.getGid());
        assertEquals("Main Hall", result.getAreaName());
        assertEquals(2, result.getRoomType());
    }

    @Test
    void createAreaRejectsDuplicateNameCaseInsensitively() {
        when(this.areaRepository.existsByGidAndAreaNameIgnoreCase(1L, "main hall")).thenReturn(true);

        SurfException exception = assertThrows(SurfException.class,
                () -> this.machineService.createArea(1L, " main hall ", 2));

        assertEquals("Area name already exists", exception.getMessage());
        verify(this.areaRepository, never()).save(any(Area.class));
    }

    @Test
    void createAreaRejectsBlankNameBeforeQueryingDatabase() {
        SurfException exception = assertThrows(SurfException.class,
                () -> this.machineService.createArea(1L, "   ", 2));

        assertEquals("Area name is required", exception.getMessage());
        verifyNoInteractions(this.areaRepository, this.machineRepository, this.onlineRepository);
    }

    @Test
    void updateAreaSavesChangesAndRefreshesActiveSessionNames() throws SurfException {
        Area existing = this.area(5L, 1L, "Old Name", 1);
        when(this.areaRepository.findByAreaIdAndGid(5L, 1L)).thenReturn(Optional.of(existing));
        when(this.areaRepository.existsByGidAndAreaNameIgnoreCaseAndAreaIdNot(1L, "New Name", 5L))
                .thenReturn(false);
        when(this.areaRepository.save(any(Area.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Area result = this.machineService.updateArea(1L, 5L, " New Name ", 3);

        assertSame(existing, result);
        assertEquals("New Name", result.getAreaName());
        assertEquals(3, result.getRoomType());
        verify(this.onlineRepository).updateAreaNameForActiveSessions(1L, 5L, "New Name");
    }

    @Test
    void updateAreaRejectsMissingArea() {
        when(this.areaRepository.findByAreaIdAndGid(5L, 1L)).thenReturn(Optional.empty());

        SurfException exception = assertThrows(SurfException.class,
                () -> this.machineService.updateArea(1L, 5L, "New Name", 3));

        assertEquals("Area not found", exception.getMessage());
        verify(this.areaRepository, never()).save(any(Area.class));
        verifyNoInteractions(this.onlineRepository);
    }

    @Test
    void deleteAreaRejectsAreaWithAssignedMachines() {
        Area existing = this.area(5L, 1L, "Main Hall", 1);
        when(this.areaRepository.findByAreaIdAndGid(5L, 1L)).thenReturn(Optional.of(existing));
        when(this.machineRepository.countByGidAndAreaId(1L, 5)).thenReturn(2L);

        SurfException exception = assertThrows(SurfException.class,
                () -> this.machineService.deleteArea(1L, 5L));

        assertEquals("Area cannot be deleted while machines are assigned to it", exception.getMessage());
        verify(this.areaRepository, never()).delete(any(Area.class));
        verifyNoInteractions(this.onlineRepository);
    }

    @Test
    void deleteAreaRejectsAreaWithActiveSessions() {
        Area existing = this.area(5L, 1L, "Main Hall", 1);
        when(this.areaRepository.findByAreaIdAndGid(5L, 1L)).thenReturn(Optional.of(existing));
        when(this.machineRepository.countByGidAndAreaId(1L, 5)).thenReturn(0L);
        when(this.onlineRepository.countByGidAndAreaIdAndOffLineTimeIsNull(1L, 5L)).thenReturn(1L);

        SurfException exception = assertThrows(SurfException.class,
                () -> this.machineService.deleteArea(1L, 5L));

        assertEquals("Area cannot be deleted while active sessions are using it", exception.getMessage());
        verify(this.areaRepository, never()).delete(any(Area.class));
    }

    @Test
    void deleteAreaDeletesUnusedArea() throws SurfException {
        Area existing = this.area(5L, 1L, "Main Hall", 1);
        when(this.areaRepository.findByAreaIdAndGid(5L, 1L)).thenReturn(Optional.of(existing));
        when(this.machineRepository.countByGidAndAreaId(1L, 5)).thenReturn(0L);
        when(this.onlineRepository.countByGidAndAreaIdAndOffLineTimeIsNull(1L, 5L)).thenReturn(0L);

        this.machineService.deleteArea(1L, 5L);

        verify(this.areaRepository).delete(existing);
    }

    @Test
    void getAreaUsesMachineAreaIdInsteadOfNetbarId() {
        Machine machine = new Machine();
        machine.setGid(3L);
        machine.setAreaId(7);
        Area expected = this.area(7L, 3L, "Main Hall", 1);
        when(this.areaRepository.findByAreaIdAndGid(7L, 3L)).thenReturn(Optional.of(expected));

        assertSame(expected, this.machineService.getArea(machine));
        verify(this.areaRepository, never()).findById(any());
    }

    private Area area(Long areaId, Long gid, String name, Integer roomType) {
        Area area = new Area();
        area.setAreaId(areaId);
        area.setGid(gid);
        area.setAreaName(name);
        area.setRoomType(roomType);
        return area;
    }
}
