namespace PrexamsLebanon.Infrastructure.Persistence.Seeding;

internal sealed record CourseSeed(string Code, string Name);
internal sealed record MajorSeed(string Name, CourseSeed[] Courses);
internal sealed record UniversitySeed(string Name, string ShortName, string City, string Website, MajorSeed[] Majors);

/// <summary>
/// Reference data for the top five Lebanese universities. Natural keys used for idempotency:
/// University.ShortName, (UniversityId, Major.Name), (MajorId, Course.Code).
/// Course codes/titles follow each university's public catalog conventions but should be
/// reviewed against the current official catalogs before production use.
/// </summary>
internal static class LebaneseUniversitySeedData
{
    private static CourseSeed C(string code, string name) => new(code, name);

    private static UniversitySeed Directory(string name, string shortName, string city) =>
        new(name, shortName, city, string.Empty,
        [
            new MajorSeed("Computer Science", []),
            new MajorSeed("Business Administration", [])
        ]);

    public static readonly UniversitySeed[] Universities =
    [
        new("American University of Beirut", "AUB", "Beirut", "https://www.aub.edu.lb",
        [
            new("Computer Science", [
                C("CMPS 200", "Introduction to Programming"),
                C("CMPS 212", "Intermediate Programming with Data Structures"),
                C("CMPS 230", "Computer Organization"),
                C("CMPS 244", "Discrete Structures"),
                C("CMPS 256", "Data Structures and Algorithms"),
                C("CMPS 272", "Software Engineering"),
                C("CMPS 277", "Database Systems"),
                C("CMPS 281", "Operating Systems"),
            ]),
            new("Electrical and Computer Engineering", [
                C("EECE 210", "Electric Circuits"),
                C("EECE 230", "Introduction to Computation"),
                C("EECE 310", "Signals and Systems"),
                C("EECE 320", "Digital Systems Design"),
                C("EECE 340", "Electronics I"),
                C("EECE 350", "Computer Architecture"),
            ]),
            new("Business Administration", [
                C("ACCT 210", "Financial Accounting"),
                C("ECON 211", "Principles of Microeconomics"),
                C("ECON 212", "Principles of Macroeconomics"),
                C("FINA 310", "Corporate Finance"),
                C("MKTG 310", "Principles of Marketing"),
                C("MNGT 310", "Organizational Behavior"),
            ]),
            new("Mathematics", [
                C("MATH 101", "Calculus and Analytic Geometry I"),
                C("MATH 102", "Calculus and Analytic Geometry II"),
                C("MATH 201", "Calculus and Analytic Geometry III"),
                C("MATH 202", "Differential Equations"),
                C("MATH 218", "Elementary Linear Algebra"),
                C("STAT 230", "Introduction to Probability and Statistics"),
            ]),
            new("Medicine", [
                C("ANAT 201", "Human Gross Anatomy"),
                C("PHYL 210", "Human Physiology"),
                C("BIOC 201", "Medical Biochemistry"),
                C("MICR 211", "Medical Microbiology"),
                C("PATH 301", "General Pathology"),
            ]),
        ]),

        new("Lebanese American University", "LAU", "Beirut / Byblos", "https://www.lau.edu.lb",
        [
            new("Computer Science", [
                C("CSC 243", "Introduction to Object-Oriented Programming"),
                C("CSC 245", "Objects and Data Abstraction"),
                C("CSC 310", "Algorithms and Data Structures"),
                C("CSC 320", "Computer Architecture and Organization"),
                C("CSC 375", "Database Management Systems"),
                C("CSC 447", "Parallel Programming for Multicore and Cluster Systems"),
                C("CSC 490", "Software Engineering"),
            ]),
            new("Business Administration", [
                C("ACT 201", "Financial Accounting"),
                C("ECO 201", "Principles of Microeconomics"),
                C("ECO 202", "Principles of Macroeconomics"),
                C("FIN 303", "Financial Management"),
                C("MKT 340", "Principles of Marketing"),
                C("MGT 301", "Management and Organizational Behavior"),
            ]),
            new("Mechanical Engineering", [
                C("MEE 210", "Statics"),
                C("MEE 311", "Thermodynamics I"),
                C("MEE 330", "Fluid Mechanics"),
                C("MEE 360", "Machine Design I"),
                C("MTH 201", "Calculus III"),
                C("MTH 304", "Differential Equations"),
            ]),
            new("Pharmacy", [
                C("PHM 210", "Pharmaceutical Organic Chemistry"),
                C("PHM 311", "Pharmacology I"),
                C("PHM 321", "Pharmaceutics I"),
                C("PHM 411", "Clinical Pharmacokinetics"),
                C("PHM 421", "Pharmacotherapeutics I"),
            ]),
        ]),

        new("Université Saint-Joseph de Beyrouth", "USJ", "Beirut", "https://www.usj.edu.lb",
        [
            new("Génie Informatique (ESIB)", [
                C("INF 101", "Algorithmique et programmation"),
                C("INF 201", "Programmation orientée objet"),
                C("INF 210", "Structures de données"),
                C("INF 301", "Bases de données"),
                C("INF 310", "Systèmes d'exploitation"),
                C("INF 320", "Réseaux informatiques"),
            ]),
            new("Génie Civil (ESIB)", [
                C("GCI 101", "Mécanique générale"),
                C("GCI 201", "Résistance des matériaux"),
                C("GCI 210", "Mécanique des fluides"),
                C("GCI 301", "Béton armé"),
                C("MAT 101", "Analyse I"),
                C("MAT 102", "Algèbre linéaire"),
            ]),
            new("Gestion et Sciences Économiques", [
                C("COM 101", "Comptabilité générale"),
                C("ECO 101", "Microéconomie"),
                C("ECO 102", "Macroéconomie"),
                C("FIN 201", "Gestion financière"),
                C("MKG 201", "Principes de marketing"),
            ]),
            new("Médecine", [
                C("ANA 101", "Anatomie générale"),
                C("PHY 201", "Physiologie humaine"),
                C("BCH 101", "Biochimie structurale"),
                C("HIS 101", "Histologie et embryologie"),
            ]),
            new("Droit", [
                C("DRT 101", "Introduction au droit"),
                C("DRT 201", "Droit des obligations"),
                C("DRT 202", "Droit constitutionnel"),
                C("DRT 301", "Droit commercial"),
            ]),
        ]),

        new("Lebanese University", "LU", "Beirut", "https://www.ul.edu.lb",
        [
            new("Computer Science (Faculty of Sciences)", [
                C("INFO 111", "Introduction to Programming"),
                C("INFO 211", "Data Structures"),
                C("INFO 221", "Object-Oriented Programming"),
                C("INFO 311", "Database Systems"),
                C("INFO 321", "Operating Systems"),
                C("MATH 111", "Calculus I"),
            ]),
            new("Engineering (Faculty of Engineering)", [
                C("ENGR 101", "Engineering Mathematics I"),
                C("ENGR 102", "General Physics"),
                C("ENGR 201", "Circuit Theory"),
                C("ENGR 202", "Strength of Materials"),
                C("ENGR 301", "Numerical Methods"),
            ]),
            new("Business Administration", [
                C("BUS 101", "Principles of Accounting"),
                C("BUS 102", "Principles of Management"),
                C("ECO 101", "Microeconomics"),
                C("ECO 102", "Macroeconomics"),
                C("BUS 301", "Financial Management"),
            ]),
            new("Law and Political Science", [
                C("LAW 101", "Introduction to Law"),
                C("LAW 201", "Constitutional Law"),
                C("LAW 202", "Law of Obligations"),
                C("LAW 301", "Public International Law"),
            ]),
            new("Chemistry (Faculty of Sciences)", [
                C("CHEM 101", "General Chemistry I"),
                C("CHEM 201", "Organic Chemistry I"),
                C("CHEM 202", "Analytical Chemistry"),
                C("CHEM 301", "Physical Chemistry"),
            ]),
        ]),

        new("American University of Science and Technology", "AUST", "Beirut", "https://www.aust.edu.lb",
        [
            new("Computer Science", [
                C("CSC 101", "Introduction to Computer Science"),
                C("CSC 201", "Programming I"),
                C("CSC 202", "Programming II"),
                C("CSC 301", "Data Structures and Algorithms"),
                C("CSC 340", "Database Systems"),
                C("CSC 410", "Software Engineering"),
            ]),
            new("Computer and Communications Engineering", [
                C("CCE 201", "Digital Logic Design"),
                C("CCE 301", "Microprocessors"),
                C("CCE 320", "Computer Networks"),
                C("CCE 330", "Signals and Systems"),
                C("MTH 201", "Calculus III"),
            ]),
            new("Business Administration", [
                C("ACC 201", "Financial Accounting"),
                C("ECO 201", "Principles of Microeconomics"),
                C("MKT 301", "Principles of Marketing"),
                C("FIN 301", "Financial Management"),
                C("MGT 301", "Principles of Management"),
            ]),
            new("Architecture", [
                C("ARC 101", "Architectural Design Studio I"),
                C("ARC 201", "History of Architecture I"),
                C("ARC 210", "Building Construction I"),
                C("ARC 301", "Environmental Control Systems"),
            ]),
            new("Pharmacy", [
                C("PHR 201", "Pharmaceutical Chemistry I"),
                C("PHR 301", "Pharmacology I"),
                C("PHR 311", "Pharmaceutics"),
                C("PHR 401", "Clinical Pharmacy"),
            ]),
        ]),

        // Directory-only entries: majors are seeded as a starting point (no courses) and are managed from the admin panel.
        Directory("University of Balamand", "UOB", "Koura / Beirut"),
        Directory("Notre Dame University - Louaize", "NDU", "Zouk Mosbeh"),
        Directory("Beirut Arab University", "BAU", "Beirut / Debbieh"),
        Directory("Lebanese International University", "LIU", "Beirut / Khiara"),
        Directory("Haigazian University", "HU", "Beirut"),
        Directory("Antonine University", "UPA", "Baabda / Zgharta"),
        Directory("Holy Spirit University of Kaslik", "USEK", "Kaslik"),
        Directory("Arts, Sciences and Technology University in Lebanon", "AUL", "Beirut"),
        Directory("Université La Sagesse", "ULS", "Beirut"),
        Directory("Jinan University", "JU", "Tripoli"),
        Directory("Islamic University of Lebanon", "IUL", "Khalde"),
        Directory("Modern University for Business and Science", "MUBS", "Damour"),
        Directory("Rafik Hariri University", "RHU", "Meshref"),
        Directory("Al-Maaref University", "MU", "Beirut"),
        Directory("Phoenicia University", "PU", "Zahrani"),
    ];
}
