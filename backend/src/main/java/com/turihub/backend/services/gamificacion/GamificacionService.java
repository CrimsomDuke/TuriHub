package com.turihub.backend.services.gamificacion;

import com.turihub.backend.dtos.gamificacion.*;
import com.turihub.backend.models.gamificacion.*;
import com.turihub.backend.models.paquetes.Paquete;
import com.turihub.backend.models.users.User;
import com.turihub.backend.repositories.gamificacion.*;
import com.turihub.backend.repositories.paquetes.PaqueteParticipanteRepository;
import com.turihub.backend.repositories.reviews.PaqueteUserReviewRepository;
import com.turihub.backend.services.paquetes.PaqueteService;
import com.turihub.backend.services.users.UserService;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

@Service
public class GamificacionService {

    private final TemporadaRepository temporadaRepository;
    private final PuntajeUsuarioRepository puntajeUsuarioRepository;
    private final EventoPuntosRepository eventoPuntosRepository;
    private final LogroRepository logroRepository;
    private final UsuarioLogroRepository usuarioLogroRepository;
    private final PaqueteParticipanteRepository paqueteParticipanteRepository;
    private final PaqueteUserReviewRepository paqueteUserReviewRepository;
    private final PaqueteService paqueteService;
    private final UserService userService;

    public GamificacionService(
            TemporadaRepository temporadaRepository,
            PuntajeUsuarioRepository puntajeUsuarioRepository,
            EventoPuntosRepository eventoPuntosRepository,
            LogroRepository logroRepository,
            UsuarioLogroRepository usuarioLogroRepository,
            PaqueteParticipanteRepository paqueteParticipanteRepository,
            PaqueteUserReviewRepository paqueteUserReviewRepository,
            PaqueteService paqueteService,
            UserService userService) {
        this.temporadaRepository = temporadaRepository;
        this.puntajeUsuarioRepository = puntajeUsuarioRepository;
        this.eventoPuntosRepository = eventoPuntosRepository;
        this.logroRepository = logroRepository;
        this.usuarioLogroRepository = usuarioLogroRepository;
        this.paqueteParticipanteRepository = paqueteParticipanteRepository;
        this.paqueteUserReviewRepository = paqueteUserReviewRepository;
        this.paqueteService = paqueteService;
        this.userService = userService;
    }

    @PostConstruct
    @Transactional
    public void inicializarDatos() {
        if (temporadaRepository.findByActivaTrue().isEmpty()) {
            Temporada temporada = new Temporada();
            temporada.setNombre("Temporada Inaugural " + LocalDate.now().getYear());
            temporada.setFechaInicio(LocalDate.now());
            temporada.setActiva(true);
            temporadaRepository.save(temporada);
        }

        crearOActualizarLogro("PRIMER_VIAJE",      "Primer viaje",        "Realizaste tu primera reserva en TuriHub",  "plane",          30);
        crearOActualizarLogro("EXPLORADOR_CIUDAD", "Nueva ciudad",        "Descubriste una ciudad boliviana nueva",    "map-pin",        20);
        crearOActualizarLogro("VOZ_COMUNIDAD",     "Voz de la comunidad", "Publicaste tu primera reseña",              "message-circle", 15);
        crearOActualizarLogro("ORGANIZADOR_GRUPO", "Organizador",         "Reservaste un tour para 3 o más personas",  "users",          25);
        crearOActualizarLogro("TOP_3_TEMPORADA",   "Podio de temporada",  "Terminaste en el top 3 del ranking",        "trophy",         100);
    }

    private void crearOActualizarLogro(String codigo, String nombre, String descripcion, String icono, int puntos) {
        Optional<Logro> existing = logroRepository.findByCodigo(codigo);
        if (existing.isPresent()) {
            Logro logro = existing.get();
            if (logro.getPuntos() != puntos) {
                logro.setPuntos(puntos);
                logroRepository.save(logro);
            }
            return;
        }
        Logro logro = new Logro();
        logro.setCodigo(codigo);
        logro.setNombre(nombre);
        logro.setDescripcion(descripcion);
        logro.setIcono(icono);
        logro.setPuntos(puntos);
        logroRepository.save(logro);
    }

    public Temporada getTemporadaActiva() {
        return temporadaRepository.findByActivaTrue()
                .orElseThrow(() -> new IllegalStateException("No hay temporada activa"));
    }

    // -------------------------------------------------------------------------
    // MECÁNICA DE PUNTOS: RESERVAS
    // -------------------------------------------------------------------------

    @Transactional
    public void procesarReservaConfirmada(Long userId, Long paqueteId, String referenciaReserva, int cantidadParticipantes) {
        Paquete paquete = paqueteService.getPaqueteById(paqueteId);
        if (paquete == null) return;

        // Base: confirmar reserva → 50 pts
        otorgarPuntos(userId, TipoEventoPuntos.RESERVA_CONFIRMADA, 50, referenciaReserva);

        // Bonus grupo (tiers excluyentes)
        if (cantidadParticipantes >= 5) {
            otorgarPuntos(userId, TipoEventoPuntos.RESERVA_GRUPAL_GRANDE, 30, referenciaReserva + ":grupo");
        } else if (cantidadParticipantes >= 2) {
            otorgarPuntos(userId, TipoEventoPuntos.RESERVA_GRUPAL_MEDIANA, 15, referenciaReserva + ":grupo");
        }

        // Logro organizador (≥3 personas)
        if (cantidadParticipantes >= 3) {
            desbloquearLogro(userId, "ORGANIZADOR_GRUPO");
        }

        // Ciudad nueva → +20 pts
        Long ciudadId = paquete.getLocalizacion().getCiudadId();
        if (paqueteParticipanteRepository.countByEncargadoAndCiudadId(userId, ciudadId) == 1) {
            otorgarPuntos(userId, TipoEventoPuntos.PRIMERA_CIUDAD, 20, "ciudad:" + ciudadId);
            desbloquearLogro(userId, "EXPLORADOR_CIUDAD");
        }

        // Tipo de turismo nuevo → +15 pts
        String tipoTurismo = paquete.getTipoTurismoNombre();
        if (paqueteParticipanteRepository.countByEncargadoAndTipoTurismo(userId, tipoTurismo) == 1) {
            otorgarPuntos(userId, TipoEventoPuntos.NUEVO_TIPO_TURISMO, 15, "tipo:" + tipoTurismo);
        }

        // Logro primera reserva
        if (eventoPuntosRepository.countByUserIdAndTipoEvento(userId, TipoEventoPuntos.RESERVA_CONFIRMADA) == 1) {
            desbloquearLogro(userId, "PRIMER_VIAJE");
        }
    }

    // -------------------------------------------------------------------------
    // MECÁNICA DE PUNTOS: RESEÑAS
    // -------------------------------------------------------------------------

    @Transactional
    public void procesarNuevaResena(Long userId, Long paqueteId, float rating, String comentario) {
        // Base: publicar reseña → 20 pts
        otorgarPuntos(userId, TipoEventoPuntos.RESENA_PUBLICADA, 20, "resena-paquete:" + paqueteId);

        // Reseña detallada (100+ chars) → +10 pts
        if (comentario != null && comentario.length() >= 100) {
            otorgarPuntos(userId, TipoEventoPuntos.RESENA_DETALLADA, 10, "resena-detalle:" + paqueteId);
        }

        // Dar un rating → +5 pts
        if (rating > 0) {
            otorgarPuntos(userId, TipoEventoPuntos.BONUS_RATING, 5, "rating:" + paqueteId);
        }

        // Logro primera reseña
        if (eventoPuntosRepository.countByUserIdAndTipoEvento(userId, TipoEventoPuntos.RESENA_PUBLICADA) == 1) {
            desbloquearLogro(userId, "VOZ_COMUNIDAD");
        }
    }

    // -------------------------------------------------------------------------
    // CORE
    // -------------------------------------------------------------------------

    @Transactional
    public boolean otorgarPuntos(Long userId, TipoEventoPuntos tipoEvento, int puntos, String referenciaUnica) {
        if (eventoPuntosRepository.existsByUserIdAndTipoEventoAndReferenciaUnica(userId, tipoEvento, referenciaUnica)) {
            return false;
        }

        User user = userService.getUserById(userId);
        if (user == null) return false;

        Temporada temporada = getTemporadaActiva();

        EventoPuntos evento = new EventoPuntos();
        evento.setUser(user);
        evento.setUserId(userId);
        evento.setTemporada(temporada);
        evento.setTemporadaId(temporada.getId());
        evento.setTipoEvento(tipoEvento);
        evento.setPuntos(puntos);
        evento.setReferenciaUnica(referenciaUnica);
        evento.setFecha(LocalDateTime.now());
        eventoPuntosRepository.save(evento);

        PuntajeUsuario puntaje = puntajeUsuarioRepository
                .findByUserIdAndTemporadaId(userId, temporada.getId())
                .orElseGet(() -> crearPuntaje(user, temporada));
        puntaje.setPuntosTotales(puntaje.getPuntosTotales() + puntos);
        puntajeUsuarioRepository.save(puntaje);
        return true;
    }

    @Transactional
    public void desbloquearLogro(Long userId, String codigoLogro) {
        Optional<Logro> logroOpt = logroRepository.findByCodigo(codigoLogro);
        if (logroOpt.isEmpty()) return;
        Logro logro = logroOpt.get();
        if (usuarioLogroRepository.existsByUserIdAndLogroId(userId, logro.getId())) return;

        User user = userService.getUserById(userId);
        if (user == null) return;

        Temporada temporada = getTemporadaActiva();
        UsuarioLogro usuarioLogro = new UsuarioLogro();
        usuarioLogro.setUser(user);
        usuarioLogro.setUserId(userId);
        usuarioLogro.setLogro(logro);
        usuarioLogro.setLogroId(logro.getId());
        usuarioLogro.setTemporada(temporada);
        usuarioLogro.setTemporadaId(temporada.getId());
        usuarioLogroRepository.save(usuarioLogro);

        // Otorgar los puntos del logro al desbloquearlo
        if (logro.getPuntos() > 0) {
            otorgarPuntos(userId, TipoEventoPuntos.LOGRO_DESBLOQUEADO, logro.getPuntos(), "logro:" + codigoLogro);
        }
    }

    private PuntajeUsuario crearPuntaje(User user, Temporada temporada) {
        PuntajeUsuario puntaje = new PuntajeUsuario();
        puntaje.setUser(user);
        puntaje.setUserId(user.getId());
        puntaje.setTemporada(temporada);
        puntaje.setTemporadaId(temporada.getId());
        return puntajeUsuarioRepository.save(puntaje);
    }

    // -------------------------------------------------------------------------
    // RANKING USUARIOS
    // -------------------------------------------------------------------------

    public List<RankingEntryDTO> getRanking(Long temporadaId, int limit) {
        List<PuntajeUsuario> puntajes = puntajeUsuarioRepository
                .findByTemporadaIdOrderByPuntosTotalesDesc(temporadaId);

        List<RankingEntryDTO> ranking = new ArrayList<>();
        int posicion = 1;
        for (PuntajeUsuario puntaje : puntajes) {
            if (posicion > limit) break;
            ranking.add(RankingEntryDTO.fromPuntaje(puntaje, posicion));
            posicion++;
        }
        return ranking;
    }

    public List<TemporadaDTO> getTemporadas() {
        return temporadaRepository.findAllByOrderByFechaInicioDesc().stream()
                .map(TemporadaDTO::fromModel)
                .toList();
    }

    public Optional<MiPosicionDTO> getMiPosicion(Long userId, Long temporadaId) {
        return puntajeUsuarioRepository.findByUserIdAndTemporadaId(userId, temporadaId)
                .map(puntaje -> {
                    MiPosicionDTO dto = new MiPosicionDTO();
                    dto.setPuntosTotales(puntaje.getPuntosTotales());
                    dto.setPosicion(puntajeUsuarioRepository
                            .countByTemporadaIdAndPuntosTotalesGreaterThan(temporadaId, puntaje.getPuntosTotales()));
                    dto.setTemporadaId(temporadaId);
                    temporadaRepository.findById(temporadaId)
                            .ifPresent(t -> dto.setTemporadaNombre(t.getNombre()));
                    return dto;
                });
    }

    public List<LogroDTO> getLogrosUsuario(Long userId) {
        List<UsuarioLogro> desbloqueados = usuarioLogroRepository.findByUserIdOrderByFechaDesbloqueoDesc(userId);
        List<Logro> todos = logroRepository.findAll();

        return todos.stream()
                .map(logro -> {
                    Optional<UsuarioLogro> usuarioLogro = desbloqueados.stream()
                            .filter(ul -> ul.getLogroId().equals(logro.getId()))
                            .findFirst();
                    return LogroDTO.fromLogro(
                            logro,
                            usuarioLogro.isPresent(),
                            usuarioLogro.map(UsuarioLogro::getFechaDesbloqueo).orElse(null)
                    );
                })
                .toList();
    }

    public List<HistorialPuntosDTO> getHistorialPuntos(Long userId) {
        return eventoPuntosRepository.findByUserIdOrderByFechaDesc(userId)
                .stream()
                .map(HistorialPuntosDTO::fromEvento)
                .toList();
    }

    // -------------------------------------------------------------------------
    // TEMPORADAS
    // -------------------------------------------------------------------------

    @Transactional
    public TemporadaDTO reiniciarTemporada(String nombreNuevaTemporada) {
        temporadaRepository.findByActivaTrue().ifPresent(temporadaActual -> {
            otorgarBadgesPodio(temporadaActual.getId());
            temporadaActual.setActiva(false);
            temporadaActual.setFechaFin(LocalDate.now());
            temporadaRepository.save(temporadaActual);
        });

        Temporada nueva = new Temporada();
        nueva.setNombre(nombreNuevaTemporada != null && !nombreNuevaTemporada.isBlank()
                ? nombreNuevaTemporada
                : "Temporada " + LocalDate.now().getYear());
        nueva.setFechaInicio(LocalDate.now());
        nueva.setActiva(true);
        return TemporadaDTO.fromModel(temporadaRepository.save(nueva));
    }

    private void otorgarBadgesPodio(Long temporadaId) {
        List<PuntajeUsuario> top3 = puntajeUsuarioRepository
                .findByTemporadaIdOrderByPuntosTotalesDesc(temporadaId);
        int count = 0;
        for (PuntajeUsuario puntaje : top3) {
            if (count >= 3) break;
            if (puntaje.getPuntosTotales() > 0) {
                desbloquearLogro(puntaje.getUserId(), "TOP_3_TEMPORADA");
            }
            count++;
        }
    }

    // -------------------------------------------------------------------------
    // RANKING PAQUETES
    // -------------------------------------------------------------------------

    public List<RankingPaqueteDTO> getRankingPaquetes(String filtro, int limit) {
        Map<Long, Long> reservasPorPaquete = new HashMap<>();
        if ("tendencias".equals(filtro)) {
            LocalDateTime hace30Dias = LocalDateTime.now().minusDays(30);
            paqueteParticipanteRepository.countRecentGroupedByPaquete(hace30Dias)
                    .forEach(row -> reservasPorPaquete.put((Long) row[0], (Long) row[1]));
        } else {
            paqueteParticipanteRepository.countGroupedByPaquete()
                    .forEach(row -> reservasPorPaquete.put((Long) row[0], (Long) row[1]));
        }

        Map<Long, Long> resenasPorPaquete = new HashMap<>();
        Map<Long, Double> ratingPorPaquete = new HashMap<>();
        paqueteUserReviewRepository.getStatsGroupedByPaquete().forEach(row -> {
            Long id = (Long) row[0];
            resenasPorPaquete.put(id, (Long) row[1]);
            ratingPorPaquete.put(id, ((Number) row[2]).doubleValue());
        });

        Set<Long> ids = new HashSet<>(reservasPorPaquete.keySet());
        ids.addAll(resenasPorPaquete.keySet());

        Map<Long, Paquete> paquetesMap = new HashMap<>();
        paqueteService.getPaquetesByIds(ids).forEach(p -> paquetesMap.put(p.getId(), p));

        List<RankingPaqueteDTO> lista = new ArrayList<>();
        for (Long paqueteId : ids) {
            Paquete paquete = paquetesMap.get(paqueteId);
            if (paquete == null) continue;

            long reservas = reservasPorPaquete.getOrDefault(paqueteId, 0L);
            long resenas = resenasPorPaquete.getOrDefault(paqueteId, 0L);
            double rating = ratingPorPaquete.getOrDefault(paqueteId, 0.0);
            double popularidad = (reservas * 50.0) + (resenas * 20.0) + (rating * 30.0);

            RankingPaqueteDTO dto = new RankingPaqueteDTO();
            dto.setPaqueteId(paqueteId);
            dto.setTitulo(paquete.getTitulo());
            dto.setTipoTurismo(paquete.getTipoTurismoNombre());
            dto.setTotalReservas(reservas);
            dto.setTotalResenas(resenas);
            dto.setCalificacionPromedio(Math.round(rating * 10.0) / 10.0);
            dto.setPuntuacionPopularidad(popularidad);
            lista.add(dto);
        }

        Comparator<RankingPaqueteDTO> comparator = switch (filtro) {
            case "reservas"   -> Comparator.comparingLong(RankingPaqueteDTO::getTotalReservas).reversed();
            case "valorados"  -> Comparator.comparingDouble(RankingPaqueteDTO::getCalificacionPromedio).reversed();
            case "tendencias" -> Comparator.comparingLong(RankingPaqueteDTO::getTotalReservas).reversed();
            default           -> Comparator.comparingDouble(RankingPaqueteDTO::getPuntuacionPopularidad).reversed();
        };
        lista.sort(comparator);

        List<RankingPaqueteDTO> resultado = new ArrayList<>();
        for (int i = 0; i < Math.min(limit, lista.size()); i++) {
            lista.get(i).setPosicion(i + 1);
            resultado.add(lista.get(i));
        }
        return resultado;
    }
}
