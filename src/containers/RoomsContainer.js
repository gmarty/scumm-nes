import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useRomDispatch } from '../contexts/RomContext';
import getScreenLabel from '../lib/getScreenLabel';
import { getMaskRuns } from '../lib/maskUtils';
import PrimaryColumn from '../components/PrimaryColumn';
import Main from '../components/Main';
import ScreenSelector from '../components/ScreenSelector';
import RoomsObjectList from '../components/RoomsObjectList';
import RoomObjectProperties from '../components/RoomObjectProperties';
import RoomsBoxList from '../components/RoomsBoxList';
import Room from '../components/Room';
import RoomMaskToggle from '../components/RoomMaskToggle';
import RoomTabs from '../components/RoomTabs';
import Palettes from '../components/Palettes';
import RoomGfx from '../components/RoomGfx';
import RoomScripts from '../components/RoomScripts';
import MainHeader from '../components/MainHeader';
import ResourceMetadata from '../components/ResourceMetadata';

// Return whether each object of a room is visible when the game starts.
const getInitialSelectedObjects = (room, globdata) =>
  (room?.objects ?? []).map(
    ({ num }) => !!(globdata.globdata[num] & 0b10000000),
  );

const RoomsContainer = ({ rooms, titles, roomgfx, globdata, preps }) => {
  const dispatch = useRomDispatch();
  const { id } = useParams();
  const [hoveredObject, setHoveredObject] = useState(null);
  const [selectedObjects, setSelectedObjects] = useState([]);
  const [hoveredBox, setHoveredBox] = useState(null);
  const [showMask, setShowMask] = useState(false);
  const [currentTab, setCurrentTab] = useState('Palettes');
  const [inspectedObject, setInspectedObject] = useState(null);
  const [previousId, setPreviousId] = useState(null);

  const currentId = typeof id === 'undefined' ? null : parseInt(id, 10);
  const room = rooms.find(({ metadata }) => metadata.id === currentId) || null;
  const baseTiles = roomgfx?.find(({ metadata }) => metadata.id === 0);
  const roomgfc = roomgfx?.find(
    ({ metadata }) => metadata.id === room?.tileset,
  );

  // Some rooms have a mask table, but no masked tiles.
  const hasMaskedTiles =
    !!room?.header && getMaskRuns(room.masktable, room.header.width).length > 0;

  // Reset the objects only when navigating to another room, not when the ROM is
  // edited (e.g. palette changes). Object.is is needed as currentId can be NaN.
  if (!Object.is(currentId, previousId)) {
    setPreviousId(currentId);
    setSelectedObjects(getInitialSelectedObjects(room, globdata));
    setInspectedObject(null);
  }

  useEffect(() => {
    if (inspectedObject !== null) {
      setCurrentTab('Object properties');
    }
  }, [inspectedObject]);

  const setSelectedObjectState = (id, state) => {
    const newSelectedObjects = [...selectedObjects];
    newSelectedObjects[id] = state;
    setSelectedObjects(newSelectedObjects);
  };

  const toggleObjectState = (id) => {
    const newSelectedObjects = [...selectedObjects];
    newSelectedObjects[id] = !newSelectedObjects[id];
    setSelectedObjects(newSelectedObjects);
  };

  const updatePalette = (i, colourId) => {
    const newPalette = structuredClone(room.palette);
    if (i % 4 === 0) {
      // Keep the first colours in sync.
      for (let i = 0; i < 16; i += 4) {
        newPalette[i] = colourId;
      }
    } else {
      newPalette[i] = colourId;
    }

    dispatch({
      type: 'changed-palette',
      screenType: 'room',
      id: currentId,
      palette: newPalette,
    });
  };

  return (
    <>
      <PrimaryColumn>
        <ScreenSelector
          rooms={rooms}
          titles={titles}
        />
        {room?.objectImages?.length > 0 && (
          <RoomsObjectList
            objects={room.objects}
            objectImages={room.objectImages}
            hoveredObject={hoveredObject}
            setHoveredObject={setHoveredObject}
            selectedObjects={selectedObjects}
            setSelectedObjectState={setSelectedObjectState}
            inspectedObject={inspectedObject}
            setInspectedObject={setInspectedObject}
          />
        )}
        {room?.boxes?.length > 0 && (
          <RoomsBoxList
            boxes={room.boxes}
            setHoveredBox={setHoveredBox}
          />
        )}
      </PrimaryColumn>

      <Main>
        {!room ? (
          <h1>Rooms</h1>
        ) : !room.header ? (
          <>
            <MainHeader
              title={getScreenLabel('room', room.metadata.id, true)}
            />
            <p>This room is empty.</p>
          </>
        ) : (
          <>
            <MainHeader title={getScreenLabel('room', room.metadata.id, true)}>
              <ResourceMetadata metadata={room.metadata} />
            </MainHeader>
            <Room
              room={room}
              baseTiles={baseTiles}
              roomgfc={roomgfc}
              hoveredObject={hoveredObject}
              setHoveredObject={setHoveredObject}
              selectedObjects={selectedObjects}
              toggleObjectState={toggleObjectState}
              hoveredBox={hoveredBox}
              showMask={showMask}
            />
            <RoomMaskToggle
              showMask={showMask}
              setShowMask={setShowMask}
              disabled={!hasMaskedTiles}
            />
            <RoomTabs
              currentTab={currentTab}
              setCurrentTab={setCurrentTab}
            />
            {currentTab === 'Palettes' && (
              <Palettes
                palette={room.palette}
                onUpdate={updatePalette}
              />
            )}
            {currentTab === 'Tilesets' && (
              <RoomGfx
                baseTiles={baseTiles}
                tileset={room.tileset}
                nametable={room.nametable}
                objectImages={room.objectImages}
                roomgfc={roomgfc}
              />
            )}
            {currentTab === 'Scripts' && (
              <RoomScripts
                excdScript={room.excdScript}
                encdScript={room.encdScript}
              />
            )}
            {currentTab === 'Object properties' && (
              <RoomObjectProperties
                object={room.objects[inspectedObject]}
                preps={preps.preps}
              />
            )}
          </>
        )}
      </Main>
    </>
  );
};

export default RoomsContainer;
