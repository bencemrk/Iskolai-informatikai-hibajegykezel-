package io.bootify.my_app.Service;

import io.bootify.my_app.DTO.CreateHiba;
import io.bootify.my_app.DTO.PatchHiba;
import io.bootify.my_app.Model.Hiba;
import io.bootify.my_app.Repository.HibaRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class HibaService {
    private HibaRepository hibaRepository;

    public HibaService(HibaRepository hibaRepository) {
        this.hibaRepository = hibaRepository;
    }

    public List<Hiba> getAllHiba(){
        return this.hibaRepository.findAll();
    }

    public Hiba getHibaById(Integer id) {
        return this.hibaRepository.findById(id).orElseThrow(() -> new RuntimeException("Hiba a ID-nál!"));
    }

    public List<Hiba> deleteHiba(Integer id){
        hibaRepository.deleteById(id);
        return this.hibaRepository.findAll();
    }

    public List<Hiba> createHiba(CreateHiba hiba){
        Hiba newHiba = new Hiba(hiba.getLocation(), hiba.getCategory(),hiba.getDescription(), "UJ");
        hibaRepository.save(newHiba);
        return this.hibaRepository.findAll();
    }

    public List<Hiba> patchHiba(Integer id, PatchHiba hiba) {
        Hiba existingHiba = hibaRepository.findById(id).orElseThrow(() -> new RuntimeException("Nincs ilyen hiba ezzel az ID-val!"));
        if(!hiba.getCategory().equals("string") || !(hiba.getCategory() == null)){
            existingHiba.setCategory(hiba.getCategory());
        }
        if(!hiba.getDescription().equals("string") || !(hiba.getDescription() == null)) {
            existingHiba.setDescription(hiba.getDescription());
        }
        if(!hiba.getLocation().equals("string") || !(hiba.getLocation() == null)){
            existingHiba.setLocation(hiba.getLocation());
        }
        if(!hiba.getStatusz().equals("string") || !(hiba.getStatusz() == null)){
            existingHiba.setStatusz(hiba.getStatusz());
        }
        hibaRepository.save(existingHiba);
        return this.hibaRepository.findAll();
    }
}
