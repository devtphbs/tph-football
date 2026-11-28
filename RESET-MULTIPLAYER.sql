-- Run once to remove all user-created clubs, global players and shared match state.
truncate table public.tph_clubs, public.tph_global_players, public.tph_league_state, public.tph_matches restart identity cascade;
