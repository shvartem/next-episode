import {useMatch} from 'react-router';
import {track} from '~/lib/analytics';

export function useShowLink(showId: number, design: 'legacy' | 'new') {
    const screen = useMatch('/favorites') ? 'favorites' : 'search';

    return () => track({name: 'show_link_clicked', properties: {showId, screen, design}});
}
