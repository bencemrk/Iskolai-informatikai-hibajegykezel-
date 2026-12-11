package io.bootify.my_app.Controller;

import io.bootify.my_app.DTO.CreateHiba;
import io.bootify.my_app.DTO.PatchHiba;
import io.bootify.my_app.Model.Hiba;
import io.bootify.my_app.Service.HibaService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
@CrossOrigin(origins = {"http://127.0.0.1:5500", "http://localhost:5500"})
@RestController
public class HibaController {

    private HibaService hibaService;

    public HibaController(HibaService hibaService) {
        this.hibaService = hibaService;
    }

    @GetMapping("allHiba")
    public List<Hiba> getAllHiba(){
        return this.hibaService.getAllHiba();
    }

    @DeleteMapping("deleteHiba")
    public List<Hiba> deleteHibaById(@RequestParam(required = true) Integer id){
        return this.hibaService.deleteHiba(id);
    }

    @PostMapping("postHiba")
    public List<Hiba> postHiba(@RequestBody CreateHiba newHiba){
        hibaService.createHiba(newHiba);
        return hibaService.getAllHiba();
    }

    @PatchMapping("patchHiba")
    public Hiba patchHiba(@RequestParam(required = true) Integer id, @RequestParam(required = true) String allapot){
        hibaService.patchHiba(id,allapot);
        return hibaService.getHibaById(id);
    }
}
