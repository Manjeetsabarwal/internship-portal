package com.shriya.backend.service;

import com.shriya.backend.entity.AcademicCollege;
import com.shriya.backend.entity.AcademicUniversity;
import com.shriya.backend.entity.InternshipProgram;
import com.shriya.backend.repository.AcademicCollegeRepository;
import com.shriya.backend.repository.AcademicUniversityRepository;
import com.shriya.backend.repository.InternshipProgramRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
public class CatalogSeeder implements CommandLineRunner {
    private final InternshipProgramRepository programs;
    private final AcademicUniversityRepository universities;
    private final AcademicCollegeRepository colleges;

    @Override
    public void run(String... args) {
        List<InternshipProgram> seedPrograms = List.of(
                program("MVA-SWV", "MVA Trust", "Social Welfare Volunteer Internship Program"),
                program("MVA-BCC", "MVA Trust", "Bilingual Communication (Spoken English & Customer Support)"),
                program("MVA-BCB", "MVA Trust", "Business Communication (Corporate Etiquette & Interview Readiness)"),
                program("MVA-TTT", "MVA Trust", "Teaching Technology & Training Skills"),
                program("MVA-CDC", "MVA Trust", "Child Development & Care"),
                program("MVA-SAFM", "MVA Trust", "Sustainable Agriculture & Farm Management"),
                program("NCPL-NIM", "NCPL", "NGO & Institutional Management"),
                program("NCPL-ABRE", "NCPL", "Agri-Business/MSME & Rural Enterprise"),
                program("NCPL-ATC", "NCPL", "Accounting/Taxation/Compliance"),
                program("NCPL-CAHR", "NCPL", "Corporate Administration/HR"),
                program("NCPL-ADAT", "NCPL", "Applied Digital Transformation, AI & Emerging Technology")
        );
        seedPrograms.forEach(p -> programs.findByCode(p.getCode()).orElseGet(() -> programs.save(p)));

        AcademicUniversity lnmu = universities.findByNameIgnoreCase("Lalit Narayan Mithila University")
                .orElseGet(() -> universities.save(AcademicUniversity.builder().name("Lalit Narayan Mithila University").active(true).build()));
        List.of("C.M. College, Darbhanga", "M.K. College, Laheriasarai", "University Department, LNMU")
                .forEach(name -> colleges.findByNameIgnoreCaseAndUniversityNameIgnoreCase(name, lnmu.getName())
                        .ifPresent(college -> {
                            college.setActive(false);
                            colleges.save(college);
                        }));
        List<String> lnmuColleges = List.of(
                "A. N. D. College, Shahpur Patory, Samastipur",
                "A. P. S. M. College, Barauni, Begusarai",
                "A.H.S.A. College, Madhubani",
                "A.M.M. College, Benipur, Darbhanga",
                "B. M. A. College, Baheri, Darbhanga",
                "B. M. College, Rahika, Madhubani",
                "B. R. B. College, Samastipur",
                "Baba Vishwanath Kedarnath Vimala College, Rampur Dudhpura, Samastipur",
                "Bahera College, Bahera, Darbhanga",
                "Basudev Ram Kishor Choudhary College, Jitwarpur Kumhira, Mushrigharari, Samastipur",
                "Bhardwaj College, Sakarpura, Hasanpur Road, Samastipur",
                "C. M. B. College, Deorh, Ghoghardiha, Madhubani",
                "C. M. College, Darbhanga",
                "C. M. J. College, Downwarihat, Madhubani",
                "C. M. Law College, Darbhanga",
                "C. M. Science College, Darbhanga",
                "Chhattu Roy College, Kishanpur, Samastipur",
                "D. B. College, Jaynagar, Madhubani",
                "D. B. K. N. College, Narhan, Samastipur",
                "D.N.Y. College, Madhubani",
                "Dr. L. K. V. D. College, Tajpur, Samastipur",
                "G. D. College, Begusarai",
                "G. M. R. D. College, Mohanpur, Samastipur",
                "G.K.P.D. College, Karpoorigram, Samastipur",
                "H. P. S. College, Madhepur, Madhubani",
                "Hari Anand College, Akaur, Benipatti, Madhubani",
                "J. K. College, Biraul, Darbhanga",
                "J. M. D. P. L. Mahila College, Madhubani",
                "J. N. College, Madhubani",
                "J. N. College, Nehra, Darbhanga",
                "Janaki Devi Gaurishankar Saraf Degree Mahila College, Jaynagar, Madhubani",
                "Janta Degree College, Korthu, Darbhanga",
                "K. S. College, Laheriasarai, Darbhanga",
                "K. V. Sc. College, Ucchaith, Madhubani",
                "K.S.R. College, Sarairanjan, Samastipur",
                "L. N. J. College, Jhanjharpur, Madhubani",
                "L.C.S. College, Darbhanga",
                "Lutan Jha College, Nanaur, Madhubani",
                "M. K. College, Laheriasarai, Darbhanga",
                "M. K. S. College, Trimuhan Chandauna, Darbhanga",
                "M. L. S. College, Sarisabpahi, Madhubani",
                "M. L. S. M. College, Darbhanga",
                "M. R. M. College, Darbhanga",
                "M.G. College, Darbhanga",
                "M.M. College, Kadirabad, Darbhanga",
                "M.M.T.M. College, Darbhanga",
                "M.R.S.M. College, Anandpur, Darbhanga",
                "Mahanth Narayan Das College, Chandauli, Ujiyarpur, Samastipur",
                "Mahanth Ram Jiwan Das College, Vishnupur, Begusarai",
                "Marwari College, Darbhanga",
                "Millat College, Laheriasarai, Darbhanga",
                "N. Jha Mahila College, Laheriasarai, Darbhanga",
                "P.D.K.J. College, Andharatharhi, Madhubani",
                "P.L.M. College, Jhanjharpur, Madhubani",
                "Q.A. Degree College, Jale, Darbhanga",
                "R. B. College, Dalsinghsarai, Samastipur",
                "R. B. S. College, Andaur, Samastipur",
                "R. C. S. College, Manjhaul, Begusarai",
                "R. K. College, Madhubani",
                "R. N. A. R. College, Samastipur",
                "R. N. College, Pandaul, Madhubani",
                "R.B.J. College, Bela, Darbhanga",
                "R.B.S. College, Teyai, Begusarai",
                "R.C.S.S. College, Bihat, Begusarai",
                "R.K.A. Law College, Begusarai",
                "R.L.S.R.M.D. College, Shivajinagar, Samastipur",
                "R.N.J.D. College, Madhwarpur, Madhubani",
                "S. B. S. S. College, Begusarai",
                "S. K. M. College, Begusarai",
                "S.K. College, Thatiya, Rosera, Samastipur",
                "S.M.J. College, Khajedih, Madhubani",
                "S.M.R.C.K. College, Samastipur",
                "S.N.M. College, Bhairaw Sthan, Madhubani",
                "Samastipur College, Samastipur",
                "Sant Kabir College, Samastipur",
                "Sati-Bharat College, Parari, Darbhanga",
                "Subdivision Govt. Degree College, Benipur, Darbhanga",
                "Triveni College, Chamtha, Begusarai",
                "U. P. College, Pusa, Samastipur",
                "U. R. College, Rosera, Samastipur",
                "V. S. J. College, Rajnagar, Madhubani",
                "Vidhi Mahavidyalay, Samastipur",
                "Women's College, Samastipur"
        );
        lnmuColleges.forEach(name -> colleges.findByNameIgnoreCaseAndUniversityNameIgnoreCase(name, lnmu.getName())
                .orElseGet(() -> colleges.save(AcademicCollege.builder().name(name).universityName(lnmu.getName()).active(true).build())));
    }

    private InternshipProgram program(String code, String provider, String title) {
        return InternshipProgram.builder().code(code).provider(provider).title(title).description("Prospectus-aligned internship topic").active(true).createdAt(LocalDateTime.now()).build();
    }
}
